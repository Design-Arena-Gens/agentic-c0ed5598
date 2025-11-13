'use client';

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CalculationMethod,
  Coordinates,
  Madhab,
  Prayer,
  PrayerTimes,
} from "adhan";
import { LoaderCircle, RefreshCcw } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";

type Position = {
  latitude: number;
  longitude: number;
};

const calculationMethods = [
  { id: "MuslimWorldLeague", label: "Muslim World League" },
  { id: "Egyptian", label: "Egyptian General Authority" },
  { id: "UmmAlQura", label: "Umm al-Qura, Makkah" },
  { id: "Karachi", label: "University of Islamic Sciences, Karachi" },
  { id: "NorthAmerica", label: "Islamic Society of North America" },
  { id: "Dubai", label: "Dubai" },
];

export function PrayerTimesCard() {
  const [position, setPosition] = useState<Position | null>(null);
  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState<(typeof calculationMethods)[number]["id"]>(
    "MuslimWorldLeague",
  );
  const [error, setError] = useState<string | null>(null);
  const t = useTranslation();

  useEffect(() => {
    locate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const locate = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported.");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (next) => {
        setPosition({
          latitude: next.coords.latitude,
          longitude: next.coords.longitude,
        });
        setLoading(false);
        setError(null);
      },
      (err) => {
        setLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setError(t.qibla.permissionDenied);
        } else {
          setError(err.message);
        }
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };

  const prayerTimes = useMemo(() => {
    if (!position) return null;
    try {
      const coords = new Coordinates(position.latitude, position.longitude);
      const methodFactory = (
        CalculationMethod as Record<
          (typeof calculationMethods)[number]["id"],
          () => ReturnType<typeof CalculationMethod.MuslimWorldLeague>
        >
      )[method];
      const params = methodFactory?.();
      if (!params) return null;
      params.madhab = Madhab.Shafi;
      const today = new Date();
      return new PrayerTimes(coords, today, params);
    } catch (err) {
      console.error(err);
      return null;
    }
  }, [position, method]);

  const formatter = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "2-digit",
      }),
    [],
  );

  const times = useMemo(() => {
    if (!prayerTimes) return [];
    const entries: {
      label: string;
      prayer: (typeof Prayer)[keyof typeof Prayer];
      date: Date;
    }[] = [
      { label: "Fajr", prayer: Prayer.Fajr, date: prayerTimes.fajr },
      { label: "Sunrise", prayer: Prayer.Sunrise, date: prayerTimes.sunrise },
      { label: "Dhuhr", prayer: Prayer.Dhuhr, date: prayerTimes.dhuhr },
      { label: "Asr", prayer: Prayer.Asr, date: prayerTimes.asr },
      { label: "Maghrib", prayer: Prayer.Maghrib, date: prayerTimes.maghrib },
      { label: "Isha", prayer: Prayer.Isha, date: prayerTimes.isha },
    ];
    return entries;
  }, [prayerTimes]);

  const nextPrayer = useMemo(() => {
    if (!prayerTimes) return null;
    const upcoming = prayerTimes.nextPrayer();
    if (!upcoming) return null;
    const date = prayerTimes.timeForPrayer(upcoming);
    if (!date) return null;
    return { prayer: upcoming, time: date };
  }, [prayerTimes]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>{t.prayer.title}</CardTitle>
          {position ? (
            <p className="text-xs text-muted-foreground">
              lat {position.latitude.toFixed(2)} · lon {position.longitude.toFixed(2)}
            </p>
          ) : null}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={locate}
          disabled={loading}
        >
          {loading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
          <RefreshCcw className="mr-2 h-4 w-4" />
          {t.prayer.refresh}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2">
          <label className="text-sm font-medium">
            {t.prayer.calculation}
          </label>
          <select
            className="h-10 rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            value={method}
            onChange={(event) =>
              setMethod(
                event.target.value as (typeof calculationMethods)[number]["id"],
              )
            }
          >
            {calculationMethods.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        {error ? (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        ) : null}
        {!prayerTimes ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <LoaderCircle className="h-4 w-4 animate-spin" />
            {t.prayer.loading}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {times.map((entry) => {
              const isNext = nextPrayer?.prayer === entry.prayer;
              return (
                <div
                  key={entry.label}
                  className="rounded-lg border bg-card/60 p-3 text-center shadow-sm"
                >
                  <div className="text-sm font-semibold">{entry.label}</div>
                  <div className="mt-1 text-lg font-light">
                    {formatter.format(entry.date)}
                  </div>
                  {isNext ? (
                    <Badge variant="secondary" className="mt-2">
                      {t.prayer.nextPrayer}
                    </Badge>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

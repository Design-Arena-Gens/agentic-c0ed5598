'use client';

import { useCallback, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Compass, LoaderCircle, MapPin } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";

type Position = {
  latitude: number;
  longitude: number;
  accuracy?: number;
};

export function QiblaWidget() {
  const [position, setPosition] = useState<Position | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = useTranslation();

  const direction = useMemo(() => {
    if (!position) return null;
    return calculateBearing(position.latitude, position.longitude);
  }, [position]);

  const handleLocate = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported in this browser.");
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (next) => {
        setPosition({
          latitude: next.coords.latitude,
          longitude: next.coords.longitude,
          accuracy: next.coords.accuracy,
        });
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setError(t.qibla.permissionDenied);
        } else {
          setError(err.message);
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
      },
    );
  }, [t.qibla.permissionDenied]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{t.qibla.title}</CardTitle>
        <Button onClick={handleLocate} variant="outline" disabled={loading}>
          {loading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
          <MapPin className="mr-2 h-4 w-4" />
          {t.qibla.locate}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col items-center gap-4">
          <div className="relative flex h-48 w-48 items-center justify-center rounded-full border-4 border-primary/40 bg-primary/5">
            <Compass className="h-10 w-10 text-primary" />
            {direction !== null ? (
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{ transform: `rotate(${direction}deg)` }}
              >
                <div className="h-20 w-2 rounded-full bg-primary" />
              </div>
            ) : null}
          </div>
          {direction !== null ? (
            <div className="text-sm text-muted-foreground">
              {t.qibla.heading}: {direction.toFixed(2)}°
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{t.qibla.prompt}</p>
          )}
          {position?.accuracy ? (
            <div className="text-xs text-muted-foreground">
              {t.qibla.accuracy}: ±{Math.round(position.accuracy)}m
            </div>
          ) : null}
        </div>
        {position ? (
          <div className="rounded-md bg-secondary/50 p-3 text-xs text-muted-foreground">
            lat {position.latitude.toFixed(4)} · lon {position.longitude.toFixed(4)}
          </div>
        ) : null}
        {error ? (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function calculateBearing(latitude: number, longitude: number) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const toDeg = (value: number) => (value * 180) / Math.PI;
  const kaabaLat = toRad(21.4225);
  const kaabaLon = toRad(39.8262);
  const latRad = toRad(latitude);
  const lonRad = toRad(longitude);
  const deltaLon = kaabaLon - lonRad;

  const y = Math.sin(deltaLon);
  const x =
    Math.cos(latRad) * Math.tan(kaabaLat) -
    Math.sin(latRad) * Math.cos(deltaLon);
  const bearing = toDeg(Math.atan2(y, x));
  return (bearing + 360) % 360;
}

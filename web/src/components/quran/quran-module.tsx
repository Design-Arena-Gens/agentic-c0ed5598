'use client';

import { useEffect, useMemo, useRef, useState } from "react";
import useSWR from "swr";
import { BookmarkIcon, LoaderCircle, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAppContext } from "@/context/app-context";
import { useTranslation } from "@/hooks/use-translation";
import clsx from "clsx";

type Chapter = {
  number: number;
  name: string;
  englishName: string;
  englishTranslation: string;
  verses: number;
  revelation: string;
};

type Verse = {
  number: number;
  arabic: string;
  english: string;
  french: string;
};

async function fetcher(url: string) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to fetch data");
  }
  return res.json();
}

export function QuranModule() {
  const [selectedChapter, setSelectedChapter] = useState<string>("1");
  const [searchTerm, setSearchTerm] = useState("");
  const [showArabic, setShowArabic] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [showFrench, setShowFrench] = useState(false);
  const [autoScroll, setAutoScroll] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: chapterData } = useSWR<{ chapters: Chapter[] }>(
    "/api/quran/chapters",
    fetcher,
  );

  const { data: versesData, isLoading: versesLoading } = useSWR<{
    verses: Verse[];
  }>(selectedChapter ? `/api/quran/verses/${selectedChapter}` : null, fetcher, {
    revalidateOnFocus: false,
  });

  const { bookmarks, toggleBookmark } = useAppContext();
  const t = useTranslation();

  const chapters = chapterData?.chapters ?? [];
  const verses = useMemo(() => versesData?.verses ?? [], [versesData]);

  const filteredVerses = useMemo(() => {
    if (!searchTerm) return verses;
    const needle = searchTerm.toLowerCase();
    return verses.filter((verse) =>
      [verse.arabic, verse.english, verse.french]
        .filter(Boolean)
        .some((text) => text.toLowerCase().includes(needle)),
    );
  }, [searchTerm, verses]);

  useEffect(() => {
    if (!autoScroll) return;
    const el = scrollRef.current;
    if (!el) return;
    const id = window.setInterval(() => {
      el.scrollBy({ top: 1, behavior: "smooth" });
      if (Math.ceil(el.scrollTop + el.clientHeight) >= el.scrollHeight) {
        el.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 80);
    return () => window.clearInterval(id);
  }, [autoScroll, filteredVerses.length]);

  const activeChapter = chapters.find(
    (chapter) => String(chapter.number) === selectedChapter,
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>{t.sections.quran}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t.quran.chapterPlaceholder}</label>
            <SelectChapter
              chapters={chapters}
              value={selectedChapter}
              onChange={setSelectedChapter}
              placeholder={t.quran.loading}
            />
          </div>
          {activeChapter ? (
            <div className="rounded border bg-secondary/50 p-3 text-sm leading-relaxed">
              <div className="font-semibold">
                {activeChapter.englishName} · {activeChapter.englishTranslation}
              </div>
              <div className="text-muted-foreground">
                {activeChapter.name} · {activeChapter.verses} verses ·{" "}
                {activeChapter.revelation}
              </div>
            </div>
          ) : null}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t.quran.verseSearch}
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
            <Tabs defaultValue="translations">
              <TabsList className="grid grid-cols-2">
                <TabsTrigger value="translations">
                  {t.quran.translationToggle}
                </TabsTrigger>
                <TabsTrigger value="options">{t.quran.autoScroll}</TabsTrigger>
              </TabsList>
              <TabsContent value="translations" className="space-y-2 pt-4">
                <LanguageToggle
                  checked={showArabic}
                  onCheckedChange={setShowArabic}
                  label={t.quran.arabic}
                />
                <LanguageToggle
                  checked={showEnglish}
                  onCheckedChange={setShowEnglish}
                  label={t.quran.english}
                />
                <LanguageToggle
                  checked={showFrench}
                  onCheckedChange={setShowFrench}
                  label={t.quran.french}
                />
              </TabsContent>
              <TabsContent value="options" className="space-y-2 pt-4">
                <LanguageToggle
                  checked={autoScroll}
                  onCheckedChange={setAutoScroll}
                  label={t.quran.autoScroll}
                />
              </TabsContent>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      <Card className="flex min-h-[420px] flex-col">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>
            {activeChapter
              ? `${activeChapter.englishName} (${activeChapter.name})`
              : t.sections.quran}
          </CardTitle>
          {versesLoading ? (
            <LoaderCircle className="h-4 w-4 animate-spin text-muted-foreground" />
          ) : (
            <Badge variant="secondary">
              {filteredVerses.length}/{verses.length}
            </Badge>
          )}
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0">
          {versesLoading ? (
            <div className="flex h-full items-center justify-center gap-2 text-sm text-muted-foreground">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              {t.quran.loading}
            </div>
          ) : filteredVerses.length === 0 ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-sm text-muted-foreground">
              {t.quran.noResults}
            </div>
          ) : (
            <ScrollArea ref={scrollRef} className="h-[540px]">
              <div className="space-y-4 p-6">
                {filteredVerses.map((verse) => {
                  const bookmarked = bookmarks.some(
                    (item) =>
                      item.chapter === Number(selectedChapter) &&
                      item.verse === verse.number,
                  );

                  return (
                    <div
                      key={`${selectedChapter}-${verse.number}`}
                      className={clsx(
                        "rounded-lg border bg-card p-4 shadow-sm transition hover:border-primary/80",
                        bookmarked && "border-primary/60",
                      )}
                    >
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <Badge variant="outline">
                          {activeChapter?.englishName} · {verse.number}
                        </Badge>
                        <Button
                          size="sm"
                          variant={bookmarked ? "secondary" : "outline"}
                          onClick={() =>
                            toggleBookmark({
                              chapter: Number(selectedChapter),
                              verse: verse.number,
                              text: verse.english || verse.arabic,
                              chapterName: activeChapter?.englishName ?? "",
                            })
                          }
                        >
                          <BookmarkIcon
                            className={clsx(
                              "mr-2 h-4 w-4",
                              bookmarked && "fill-current",
                            )}
                          />
                          {bookmarked
                            ? t.quran.removeBookmark
                            : t.quran.addBookmark}
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {showArabic && verse.arabic ? (
                          <p className="text-lg font-semibold leading-relaxed text-right">
                            {verse.arabic}
                          </p>
                        ) : null}
                        {showEnglish && verse.english ? (
                          <p className="text-sm leading-relaxed">
                            {verse.english}
                          </p>
                        ) : null}
                        {showFrench && verse.french ? (
                          <p className="text-sm leading-relaxed text-muted-foreground">
                            {verse.french}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

type LanguageToggleProps = {
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
  label: string;
};

function LanguageToggle({
  checked,
  onCheckedChange,
  label,
}: LanguageToggleProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
      <span className="text-sm font-medium">{label}</span>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

type SelectChapterProps = {
  chapters: Chapter[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
};

function SelectChapter({
  chapters,
  value,
  onChange,
  placeholder,
}: SelectChapterProps) {
  return (
    <div className="grid gap-2">
      <select
        className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={!chapters.length}
      >
        {!chapters.length ? (
          <option value="">{placeholder}</option>
        ) : null}
        {chapters.map((chapter) => (
          <option key={chapter.number} value={chapter.number}>
            {chapter.number}. {chapter.englishName}
          </option>
        ))}
      </select>
    </div>
  );
}

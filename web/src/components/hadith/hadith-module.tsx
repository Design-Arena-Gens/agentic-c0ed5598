'use client';

import { FormEvent, useState } from "react";
import useSWR from "swr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LoaderCircle, Search } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";

type Hadith = {
  number: string;
  arabic: string;
  translation: string;
  book: string;
  url?: string;
};

async function fetcher(url: string) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to fetch hadith");
  }
  return res.json();
}

export function HadithModule() {
  const [query, setQuery] = useState("mercy");
  const [submitted, setSubmitted] = useState("mercy");
  const t = useTranslation();

  const { data, isLoading, error, mutate } = useSWR<{ results: Hadith[] }>(
    submitted ? `/api/hadith?q=${encodeURIComponent(submitted)}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
    },
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;
    setSubmitted(query.trim());
    mutate(undefined, { revalidate: true });
  };

  const results = data?.results ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.sections.hadith}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 md:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.hadith.searchPlaceholder}
            />
          </div>
          <Button type="submit" disabled={isLoading}>
            {isLoading && (
              <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
            )}
            {t.hadith.searchButton}
          </Button>
        </form>
        {error ? (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
            {error.message}
          </div>
        ) : null}
        {isLoading && !results.length ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <LoaderCircle className="h-4 w-4 animate-spin" />
            {t.hadith.loading}
          </div>
        ) : null}
        {!isLoading && results.length === 0 ? (
          <div className="rounded-md border p-4 text-sm text-muted-foreground">
            {t.hadith.emptyState}
          </div>
        ) : null}
        {results.length ? (
          <ScrollArea className="h-[420px] rounded-md border">
            <div className="space-y-4 p-4">
              {results.map((item) => (
                <article key={item.number} className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <Badge variant="secondary">
                      {t.hadith.sourceLabel}: {item.book} · {item.number}
                    </Badge>
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-primary underline"
                      >
                        {item.url.replace(/^https?:\/\//, "")}
                      </a>
                    ) : null}
                  </div>
                  <p className="text-right text-lg leading-loose">{item.arabic}</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.translation}
                  </p>
                </article>
              ))}
            </div>
          </ScrollArea>
        ) : null}
      </CardContent>
    </Card>
  );
}

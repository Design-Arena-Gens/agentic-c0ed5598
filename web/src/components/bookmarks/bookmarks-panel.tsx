'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookmarkX } from "lucide-react";
import { useAppContext } from "@/context/app-context";
import { useTranslation } from "@/hooks/use-translation";

export function BookmarksPanel() {
  const { bookmarks, toggleBookmark } = useAppContext();
  const t = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.sections.bookmarks}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {bookmarks.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t.quran.addBookmark}
          </p>
        ) : (
          bookmarks.map((bookmark) => (
            <div
              key={`${bookmark.chapter}-${bookmark.verse}`}
              className="rounded-lg border bg-card/60 p-3 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-semibold">
                  {bookmark.chapterName} · {bookmark.verse}
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => toggleBookmark(bookmark)}
                >
                  <BookmarkX className="mr-2 h-4 w-4" />
                  {t.quran.removeBookmark}
                </Button>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {bookmark.text}
              </p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

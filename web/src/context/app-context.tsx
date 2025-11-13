'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

export type Language = "en" | "ar" | "fr";

type AppContextValue = {
  language: Language;
  setLanguage: (lang: Language) => void;
  bookmarks: QuranBookmark[];
  toggleBookmark: (bookmark: QuranBookmark) => void;
};

export type QuranBookmark = {
  chapter: number;
  verse: number;
  text: string;
  chapterName: string;
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>(() => {
    if (typeof window === "undefined") {
      return [];
    }
    try {
      const stored = window.localStorage.getItem("bookmarks");
      return stored ? (JSON.parse(stored) as QuranBookmark[]) : [];
    } catch {
      return [];
    }
  });

  const toggleBookmark = useCallback((bookmark: QuranBookmark) => {
    setBookmarks((prev) => {
      const exists = prev.some(
        (item) =>
          item.chapter === bookmark.chapter && item.verse === bookmark.verse,
      );
      const next = exists
        ? prev.filter(
            (item) =>
              !(
                item.chapter === bookmark.chapter &&
                item.verse === bookmark.verse
              ),
          )
        : [...prev, bookmark];
      try {
        window.localStorage.setItem("bookmarks", JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      bookmarks,
      toggleBookmark,
    }),
    [language, bookmarks, toggleBookmark],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return context;
}

'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ModeToggle } from "@/components/mode-toggle";
import { QuranModule } from "@/components/quran/quran-module";
import { HadithModule } from "@/components/hadith/hadith-module";
import { AdhkarModule } from "@/components/adhkar/adhkar-module";
import { PrayerTimesCard } from "@/components/prayer/prayer-times-card";
import { QiblaWidget } from "@/components/qibla/qibla-widget";
import { BookmarksPanel } from "@/components/bookmarks/bookmarks-panel";
import { useTranslation } from "@/hooks/use-translation";

export default function Home() {
  const t = useTranslation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-sky-100 pb-16 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="mx-auto max-w-7xl space-y-10 px-4 pt-8 sm:px-6 lg:px-8">
        <header className="rounded-3xl border bg-white/80 p-6 shadow-xl shadow-sky-200/50 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none md:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 px-4 py-1 text-sm font-semibold text-white shadow-lg">
                {t.appName}
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
                {t.tagline}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <LanguageSwitcher />
              <ModeToggle />
            </div>
          </div>
        </header>

        <main className="grid gap-8 lg:grid-cols-[1.7fr_1fr]">
          <section className="space-y-6">
            <Tabs defaultValue="quran" className="space-y-6">
              <TabsList className="grid gap-2 bg-white/80 p-1 shadow-sm dark:bg-slate-900/70 md:grid-cols-3">
                <TabsTrigger value="quran">{t.sections.quran}</TabsTrigger>
                <TabsTrigger value="hadith">{t.sections.hadith}</TabsTrigger>
                <TabsTrigger value="adhkar">{t.sections.adhkar}</TabsTrigger>
              </TabsList>
              <TabsContent value="quran" className="space-y-6">
                <QuranModule />
              </TabsContent>
              <TabsContent value="hadith">
                <HadithModule />
              </TabsContent>
              <TabsContent value="adhkar">
                <AdhkarModule />
              </TabsContent>
            </Tabs>
          </section>
          <aside className="space-y-6">
            <PrayerTimesCard />
            <QiblaWidget />
            <BookmarksPanel />
          </aside>
        </main>
      </div>
    </div>
  );
}

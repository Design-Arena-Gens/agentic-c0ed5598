'use client';

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ClipboardCheck, ClipboardCopy } from "lucide-react";
import { adhkarLibrary } from "@/data/adhkar";
import { useTranslation } from "@/hooks/use-translation";
import { useAppContext } from "@/context/app-context";

export function AdhkarModule() {
  const t = useTranslation();
  const { language } = useAppContext();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (content: string, id: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const labelMap: Record<string, string> = {
    morning: t.adhkar.morning,
    evening: t.adhkar.evening,
    prayer: t.adhkar.prayer,
    fasting: t.adhkar.fasting,
    travel: t.adhkar.travel,
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.sections.adhkar}</CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="multiple" className="space-y-4">
          {adhkarLibrary.map((category) => (
            <AccordionItem key={category.id} value={category.id}>
              <AccordionTrigger className="text-left">
                <span className="text-base font-semibold">
                  {labelMap[category.id]}
                </span>
              </AccordionTrigger>
              <AccordionContent className="space-y-4">
                {category.items.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-lg border bg-card/60 p-4 shadow-sm"
                  >
                    <header className="mb-3 flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{item.repetition}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {item.reference}
                      </span>
                    </header>
                    <p className="text-right text-lg leading-loose">
                      {item.arabic}
                    </p>
                    <p className="mt-2 text-[13px] uppercase tracking-wide text-muted-foreground">
                      {item.transliteration}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed">
                      {language === "en"
                        ? item.translation.en
                        : language === "fr"
                          ? item.translation.fr
                          : item.translation.ar}
                    </p>
                    {language === "en" ? (
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {item.translation.fr}
                      </p>
                    ) : null}
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3"
                      onClick={() =>
                        handleCopy(
                          `${item.arabic}\n\n${
                            language === "en"
                              ? item.translation.en
                              : language === "fr"
                                ? item.translation.fr
                                : item.translation.ar
                          }`,
                          item.id,
                        )
                      }
                    >
                      {copiedId === item.id ? (
                        <>
                          <ClipboardCheck className="mr-2 h-4 w-4 text-emerald-500" />
                          {t.adhkar.copied}
                        </>
                      ) : (
                        <>
                          <ClipboardCopy className="mr-2 h-4 w-4" />
                          {t.adhkar.copy}
                        </>
                      )}
                    </Button>
                  </article>
                ))}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}

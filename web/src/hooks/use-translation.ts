'use client';

import { useAppContext } from "@/context/app-context";
import { useMemo } from "react";
import { translations } from "@/lib/i18n";

export function useTranslation() {
  const { language } = useAppContext();
  return useMemo(() => translations[language], [language]);
}

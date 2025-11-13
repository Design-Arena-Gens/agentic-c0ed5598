'use client';

import { useAppContext, type Language } from "@/context/app-context";
import { useTranslation } from "@/hooks/use-translation";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function LanguageSwitcher() {
  const { language, setLanguage } = useAppContext();
  const t = useTranslation();

  const handleChange = (value: string) => {
    setLanguage(value as Language);
  };

  return (
    <Select value={language} onValueChange={handleChange}>
      <SelectTrigger className="w-[160px]">
        <SelectValue placeholder={t.language.label} />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="en">{t.language.english}</SelectItem>
          <SelectItem value="ar">{t.language.arabic}</SelectItem>
          <SelectItem value="fr">{t.language.french}</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

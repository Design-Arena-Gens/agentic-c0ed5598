'use client';

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import { useTranslation } from "@/hooks/use-translation";

export function ModeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const t = useTranslation();

  const isDark = (theme ?? resolvedTheme) === "dark";

  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={isDark ? t.themeToggle.light : t.themeToggle.dark}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? (
        <Sun className="h-4 w-4" />
      ) : (
        <Moon className="h-4 w-4" />
      )}
    </Button>
  );
}

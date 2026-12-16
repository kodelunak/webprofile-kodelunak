"use client";

import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations("Common");

  return (
    <button
      aria-label={t("toggleTheme")}
      className="inline-flex size-10 items-center justify-center rounded-full border border-current/20 text-lg hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      type="button"
    >
      <span aria-hidden="true">◐</span>
    </button>
  );
}

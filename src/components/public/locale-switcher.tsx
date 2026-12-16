"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { resolveArticleLocalePath } from "@/actions/articles";
import { usePathname, useRouter } from "@/i18n/navigation";

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Common");
  const [isPending, startTransition] = useTransition();
  const nextLocale = locale === "id" ? "en" : "id";

  return (
    <button
      aria-label={t("switchLanguage")}
      className="inline-flex h-10 min-w-10 items-center justify-center rounded-full border border-current/20 px-3 text-sm font-semibold hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          const articlePath = pathname.match(/^\/articles\/([^/]+)$/);
          const nextPath = articlePath
            ? await resolveArticleLocalePath(
                articlePath[1],
                locale === "en" ? "en" : "id",
                nextLocale,
              )
            : pathname;
          router.replace(nextPath, { locale: nextLocale });
        });
      }}
      type="button"
    >
      {nextLocale.toUpperCase()}
    </button>
  );
}

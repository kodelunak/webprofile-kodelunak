import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["id", "en"],
  defaultLocale: "id",
  localePrefix: "always",
  localeDetection: false,
  localeCookie: {
    name: "kodelunak.locale",
  },
  alternateLinks: false,
});

export type AppLocale = (typeof routing.locales)[number];

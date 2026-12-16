import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { Suspense, type ReactNode } from "react";
import { notFound } from "next/navigation";
import { PublicFooter } from "@/components/public/public-footer";
import { PublicHeader } from "@/components/public/public-header";
import { OrganizationJsonLd } from "@/components/public/organization-json-ld";
import { ThemeProvider } from "@/components/public/theme-provider";
import { routing } from "@/i18n/routing";
import { getCompanyProfile } from "@/lib/public-data";
import { getSiteUrl } from "@/lib/seo";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: "KodeLunak",
    template: "%s | KodeLunak",
  },
  icons: {
    icon: "/brand/icon.png",
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <NextIntlClientProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <Suspense fallback={null}>
              <PublicChrome>{children}</PublicChrome>
            </Suspense>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

async function PublicChrome({ children }: { children: ReactNode }) {
  const profile = await getCompanyProfile();

  return (
    <>
      <OrganizationJsonLd profile={profile} />
      <PublicHeader siteName={profile.name} whatsapp={profile.whatsapp} />
      <main id="main-content" className="min-h-[65vh]">
        {children}
      </main>
      <PublicFooter siteName={profile.name} />
    </>
  );
}

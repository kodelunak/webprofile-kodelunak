import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { whatsappHref } from "@/lib/public-data";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeToggle } from "./theme-toggle";

export async function PublicHeader({
  siteName,
  whatsapp,
}: {
  siteName: string;
  whatsapp: string | null;
}) {
  const t = await getTranslations("Navigation");
  const common = await getTranslations("Common");
  const consultationHref = whatsappHref(whatsapp);

  return (
    <>
      <a className="skip-link" href="#main-content">
        {common("skipToContent")}
      </a>
      <header className="sticky top-0 z-30 border-b border-foreground/10 bg-background/95">
        <div className="mx-auto flex max-w-shell flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-3 lg:px-8">
          <Link
            aria-label={`${siteName} — ${t("home")}`}
            className="flex items-center gap-3 no-underline"
            href="/"
          >
            <Image
              alt=""
              className="size-10 object-contain"
              height={48}
              priority
              src="/brand/logo.png"
              width={48}
            />
            <span className="font-semibold tracking-tight">{siteName}</span>
          </Link>
          <nav
            aria-label={t("mainNav")}
            className="order-3 flex w-full flex-wrap items-center gap-x-5 gap-y-2 text-sm sm:order-none sm:w-auto"
          >
            <Link className="no-underline hover:text-accent" href="/#services">
              {t("services")}
            </Link>
            <Link className="no-underline hover:text-accent" href="/projects">
              {t("portfolio")}
            </Link>
            <Link className="no-underline hover:text-accent" href="/articles">
              {t("articles")}
            </Link>
            <Link className="no-underline hover:text-accent" href="/#contact">
              {t("contact")}
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:ml-0">
            {consultationHref ? (
              <a
                className="hidden rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground no-underline hover:opacity-90 md:inline-flex"
                href={consultationHref}
                rel="noreferrer"
                target="_blank"
              >
                {common("consult")}
              </a>
            ) : null}
            <LocaleSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>
    </>
  );
}

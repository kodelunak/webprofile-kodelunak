import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function NotFoundContent() {
  const t = await getTranslations("NotFound");

  return (
    <section className="mx-auto max-w-shell px-5 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">
        404
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="mx-auto mt-4 text-muted">{t("description")}</p>
      <Link
        className="mt-8 inline-flex rounded-full bg-accent px-5 py-3 font-semibold text-accent-foreground no-underline"
        href="/"
      >
        {t("home")}
      </Link>
    </section>
  );
}

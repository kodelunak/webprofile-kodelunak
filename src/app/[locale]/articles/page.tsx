import type { Metadata } from "next";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { getPublishedArticlePage } from "@/lib/articles";
import { localizedPath } from "@/lib/seo";

type ArticlesPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

function getPageNumber(value: string | string[] | undefined): number {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isSafeInteger(parsed) && parsed > 0 && parsed <= 1000000
    ? parsed
    : 1;
}

export async function generateMetadata({
  params,
  searchParams,
}: ArticlesPageProps): Promise<Metadata> {
  const [{ locale }, { page: pageParam }, t] = await Promise.all([
    params,
    searchParams,
    getTranslations("Articles"),
  ]);
  const appLocale = locale === "en" ? "en" : "id";
  const page = getPageNumber(pageParam);
  const basePath = localizedPath(appLocale, "/articles");
  const path = page > 1 ? `${basePath}?page=${page}` : basePath;
  const title =
    page > 1
      ? `${t("metaTitle")} — ${appLocale === "en" ? "Page" : "Halaman"} ${page}`
      : t("metaTitle");
  const description =
    page > 1
      ? `${t("metaDescription")} (${appLocale === "en" ? "Page" : "Halaman"} ${page})`
      : t("metaDescription");

  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: {
        id: localizedPath("id", "/articles"),
        en: localizedPath("en", "/articles"),
      },
    },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "KodeLunak",
      locale: appLocale === "id" ? "id_ID" : "en_US",
      type: "website",
      images: ["/brand/icon.png"],
    },
  };
}

export default function ArticlesPage({ searchParams }: ArticlesPageProps) {
  return (
    <Suspense fallback={null}>
      <ArticlesContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ArticlesContent({
  searchParams,
}: {
  searchParams: ArticlesPageProps["searchParams"];
}) {
  const [{ page: pageParam }, locale, t] = await Promise.all([
    searchParams,
    getLocale(),
    getTranslations("Articles"),
  ]);
  const appLocale = locale === "en" ? "en" : "id";
  const page = getPageNumber(pageParam);
  const {
    articles,
    page: currentPage,
    pageCount,
  } = await getPublishedArticlePage(appLocale, page);

  return (
    <section className="mx-auto max-w-shell px-5 py-16 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">
        {t("eyebrow")}
      </p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">{t("title")}</h1>
      {articles.length ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => {
            const slug =
              appLocale === "en" ? article.slugEn : article.slugIdn;
            const title =
              appLocale === "en" ? article.titleEn : article.titleIdn;
            const excerpt =
              appLocale === "en" ? article.excerptEn : article.excerptIdn;
            const publishedAt = article.publishedAt ?? article.createdAt;

            if (!slug || !title) {
              return null;
            }

            return (
              <article
                className="overflow-hidden rounded-2xl border border-foreground/10"
                key={article.id}
              >
                {article.coverUrl ? (
                  <Image
                    alt={title}
                    className="aspect-[16/10] w-full object-cover"
                    height={480}
                    src={article.coverUrl}
                    unoptimized
                    width={768}
                  />
                ) : null}
                <div className="p-5">
                  <p className="text-sm text-muted">
                    <time dateTime={publishedAt.toISOString()}>
                      {new Intl.DateTimeFormat(
                        appLocale === "en" ? "en-US" : "id-ID",
                        { dateStyle: "long" },
                      ).format(publishedAt)}
                    </time>
                    {" · "}
                    {article.author.name}
                  </p>
                  <h2 className="mt-3 text-xl font-semibold">
                    <Link
                      className="no-underline hover:text-accent"
                      href={`/articles/${slug}`}
                    >
                      {title}
                    </Link>
                  </h2>
                  {excerpt?.trim() ? (
                    <p className="mt-3 line-clamp-3 leading-7 text-muted">
                      {excerpt}
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="mt-8 text-muted">{t("empty")}</p>
      )}

      {pageCount > 1 ? (
        <nav
          aria-label={t("pagination")}
          className="mt-10 flex flex-wrap items-center justify-center gap-2"
        >
          {currentPage > 1 ? (
            <Link
              className="rounded-md border border-foreground/20 px-3 py-2 text-sm hover:border-accent"
              href={`/articles?page=${currentPage - 1}`}
            >
              {t("previous")}
            </Link>
          ) : null}
          {Array.from(
            {
              length:
                Math.min(pageCount, currentPage + 2) -
                Math.max(1, currentPage - 2) +
                1,
            },
            (_, index) => Math.max(1, currentPage - 2) + index,
          ).map(
            (pageNumber) => (
              <Link
                aria-current={pageNumber === currentPage ? "page" : undefined}
                className="rounded-md border border-foreground/20 px-3 py-2 text-sm aria-[current=page]:border-accent aria-[current=page]:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-accent-foreground"
                href={
                  pageNumber === 1
                    ? "/articles"
                    : `/articles?page=${pageNumber}`
                }
                key={pageNumber}
              >
                {pageNumber}
              </Link>
            ),
          )}
          {currentPage < pageCount ? (
            <Link
              className="rounded-md border border-foreground/20 px-3 py-2 text-sm hover:border-accent"
              href={`/articles?page=${currentPage + 1}`}
            >
              {t("next")}
            </Link>
          ) : null}
        </nav>
      ) : null}
    </section>
  );
}

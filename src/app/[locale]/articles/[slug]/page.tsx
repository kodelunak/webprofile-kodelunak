import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MarkdownContent } from "@/components/markdown-content";
import { JsonLd } from "@/components/public/json-ld";
import { Link } from "@/i18n/navigation";
import { hasEnglishArticleContent } from "@/lib/article-content";
import { getPublicArticleBySlug } from "@/lib/articles";
import type { AppLocale } from "@/i18n/routing";
import { absoluteSiteUrl, localizedPath } from "@/lib/seo";

type ArticlePageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

function getAppLocale(locale: string): AppLocale {
  return locale === "en" ? "en" : "id";
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const appLocale = getAppLocale(locale);
  const article = await getPublicArticleBySlug(appLocale, slug);

  if (!article) {
    return {
      title: appLocale === "en" ? "Article not found" : "Artikel tidak ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const englishArticle =
    appLocale === "en" && hasEnglishArticleContent(article) ? article : null;
  if (appLocale === "en" && !englishArticle) {
    return {
      title: "Article not found",
      robots: { index: false, follow: false },
    };
  }
  const title = englishArticle?.titleEn ?? article.titleIdn;
  const excerpt = englishArticle?.excerptEn ?? article.excerptIdn;
  const description = excerpt?.trim() || title;
  const path = localizedPath(appLocale, `/articles/${slug}`);
  const hasEnglish = hasEnglishArticleContent(article);
  const languages = {
    id: localizedPath("id", `/articles/${article.slugIdn}`),
    ...(hasEnglish
      ? {
          en: localizedPath("en", `/articles/${article.slugEn}`),
        }
      : {}),
  };

  return {
    title,
    description,
    alternates: { canonical: path, languages },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "KodeLunak",
      locale: appLocale === "id" ? "id_ID" : "en_US",
      type: "article",
      publishedTime: (article.publishedAt ?? article.createdAt).toISOString(),
      modifiedTime: article.updatedAt.toISOString(),
      authors: [article.author.name],
      images: [article.coverUrl || "/brand/icon.png"],
    },
  };
}

export default function ArticleDetailPage({ params }: ArticlePageProps) {
  return (
    <Suspense fallback={null}>
      <ArticleDetailContent params={params} />
    </Suspense>
  );
}

async function ArticleDetailContent({ params }: ArticlePageProps) {
  const [{ locale, slug }, articlesText, commonText] = await Promise.all([
    params,
    getTranslations("Articles"),
    getTranslations("Common"),
  ]);
  const appLocale = getAppLocale(locale);
  await connection();
  const article = await getPublicArticleBySlug(appLocale, slug);

  if (!article) {
    notFound();
  }

  const english = appLocale === "en";
  const englishArticle =
    english && hasEnglishArticleContent(article) ? article : null;
  if (english && !englishArticle) {
    notFound();
  }
  const title = englishArticle?.titleEn ?? article.titleIdn;
  const content = englishArticle?.contentEn ?? article.contentIdn;
  const excerpt = englishArticle?.excerptEn ?? article.excerptIdn;
  const publishedAt = article.publishedAt ?? article.createdAt;
  const pagePath = localizedPath(appLocale, `/articles/${slug}`);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: excerpt?.trim() || title,
    inLanguage: appLocale,
    datePublished: publishedAt.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    author: {
      "@type": "Person",
      name: article.author.name,
    },
    publisher: {
      "@type": "Organization",
      name: "KodeLunak",
    },
    mainEntityOfPage: absoluteSiteUrl(pagePath),
    ...(article.coverUrl
      ? { image: [absoluteSiteUrl(article.coverUrl)] }
      : {}),
  };

  return (
    <article className="mx-auto max-w-3xl px-5 py-12 lg:px-8">
      <JsonLd value={structuredData} />
      <Link className="font-medium" href="/articles">
        ← {articlesText("backToArticles")}
      </Link>
      <header className="mt-8">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          {title}
        </h1>
        {excerpt?.trim() ? (
          <p className="mt-5 text-lg leading-8 text-muted">{excerpt}</p>
        ) : null}
        <p className="mt-5 text-sm text-muted">
          {articlesText("author")} {article.author.name}
          {" · "}
          <time dateTime={publishedAt.toISOString()}>
            {new Intl.DateTimeFormat(english ? "en-US" : "id-ID", {
              dateStyle: "long",
            }).format(publishedAt)}
          </time>
        </p>
        {article.coverUrl ? (
          <Image
            alt={title}
            className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover"
            height={810}
            loading="eager"
            src={article.coverUrl}
            unoptimized
            width={1440}
          />
        ) : null}
      </header>

      <div className="mt-10">
        <MarkdownContent content={content} />
      </div>

      <aside className="mt-14 rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-6 sm:p-8">
        <h2 className="text-2xl font-semibold">
          {articlesText("consultationTitle")}
        </h2>
        <p className="mt-3 leading-7 text-muted">
          {articlesText("consultationDescription")}
        </p>
        <Link
          className="mt-5 inline-flex rounded-full bg-accent px-5 py-3 font-semibold text-accent-foreground no-underline"
          href="/#contact"
        >
          {articlesText("consultationLink")} · {commonText("consult")}
        </Link>
      </aside>
    </article>
  );
}

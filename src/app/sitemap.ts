import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteUrl, localizedPath } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const [projects, articles, englishArticles] = await Promise.all([
    prisma.project.findMany({
      where: { isPublished: true },
      select: { slug: true, updatedAt: true },
    }),
    prisma.article.findMany({
      where: { isPublished: true },
      select: {
        id: true,
        slugIdn: true,
        slugEn: true,
        publishedAt: true,
        updatedAt: true,
      },
    }),
    prisma.article.findMany({
      where: {
        isPublished: true,
        slugEn: { not: null },
        titleEn: { not: null },
        contentEn: { not: null },
      },
      select: { id: true, slugEn: true },
    }),
  ]);
  const baseUrl = getSiteUrl();
  const toAbsoluteUrl = (path: string) => new URL(path, baseUrl).toString();
  const homeLanguages = {
    id: toAbsoluteUrl(localizedPath("id", "/")),
    en: toAbsoluteUrl(localizedPath("en", "/")),
  };
  const publicPages = ["/", "/projects", "/articles"] as const;
  const staticEntries: MetadataRoute.Sitemap = publicPages.flatMap((path) =>
    (["id", "en"] as const).map((locale) => ({
      url: toAbsoluteUrl(localizedPath(locale, path)),
      alternates: {
        languages:
          path === "/"
            ? homeLanguages
            : {
                id: toAbsoluteUrl(localizedPath("id", path)),
                en: toAbsoluteUrl(localizedPath("en", path)),
              },
      },
    })),
  );

  const projectEntries: MetadataRoute.Sitemap = projects.flatMap((project) => {
    const idPath = localizedPath("id", `/projects/${project.slug}`);
    const enPath = localizedPath("en", `/projects/${project.slug}`);
    const languages = {
      id: toAbsoluteUrl(idPath),
      en: toAbsoluteUrl(enPath),
    };

    return (["id", "en"] as const).map((locale) => ({
      url: toAbsoluteUrl(locale === "id" ? idPath : enPath),
      lastModified: project.updatedAt,
      alternates: { languages },
    }));
  });

  const englishSlugs = new Map<number, string>();
  for (const article of englishArticles) {
    if (article.slugEn) {
      englishSlugs.set(article.id, article.slugEn);
    }
  }
  const articleEntries: MetadataRoute.Sitemap = articles.flatMap((article) => {
    const englishSlug = englishSlugs.get(article.id);
    const idPath = localizedPath("id", `/articles/${article.slugIdn}`);
    const languages = {
      id: toAbsoluteUrl(idPath),
      ...(englishSlug
        ? {
            en: toAbsoluteUrl(localizedPath("en", `/articles/${englishSlug}`)),
          }
        : {}),
    };
    const entries: MetadataRoute.Sitemap = [
      {
        url: toAbsoluteUrl(idPath),
        lastModified: article.publishedAt ?? article.updatedAt,
        alternates: { languages },
      },
    ];

    if (englishSlug) {
      const englishPath = localizedPath("en", `/articles/${englishSlug}`);
      entries.push({
        url: toAbsoluteUrl(englishPath),
        lastModified: article.publishedAt ?? article.updatedAt,
        alternates: { languages },
      });
    }

    return entries;
  });

  return [...staticEntries, ...projectEntries, ...articleEntries];
}

import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import type { AppLocale } from "@/i18n/routing";
import { hasEnglishArticleContent } from "@/lib/article-content";
import { prisma } from "@/lib/prisma";

export const ARTICLES_PER_PAGE = 9;

export const getPublicArticleBySlug = cache(
  async (locale: AppLocale, slug: string) => {
    await connection();

    if (locale === "id") {
      return prisma.article.findFirst({
        where: { slugIdn: slug, isPublished: true },
        include: { author: { select: { name: true } } },
      });
    }

    const article = await prisma.article.findFirst({
      where: {
        slugEn: slug,
        isPublished: true,
        titleEn: { not: null },
        contentEn: { not: null },
      },
      include: { author: { select: { name: true } } },
    });

    return article && hasEnglishArticleContent(article) ? article : null;
  },
);

export const getPublishedArticlePage = cache(
  async (locale: AppLocale, page: number) => {
    await connection();

    const where =
      locale === "en"
        ? {
            isPublished: true,
            slugEn: { not: null },
            titleEn: { not: null },
            contentEn: { not: null },
          }
        : { isPublished: true };

    const total = await prisma.article.count({ where });
    const pageCount = Math.ceil(total / ARTICLES_PER_PAGE);
    const currentPage = pageCount ? Math.min(page, pageCount) : 1;
    const articles = await prisma.article.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      skip: (currentPage - 1) * ARTICLES_PER_PAGE,
      take: ARTICLES_PER_PAGE,
      select: {
        id: true,
        slugIdn: true,
        slugEn: true,
        titleIdn: true,
        titleEn: true,
        excerptIdn: true,
        excerptEn: true,
        coverUrl: true,
        publishedAt: true,
        createdAt: true,
        author: { select: { name: true } },
      },
    });

    return {
      articles,
      total,
      page: currentPage,
      pageCount,
    };
  },
);

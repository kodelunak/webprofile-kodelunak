"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { hasEnglishArticleContent } from "@/lib/article-content";
import { isPrismaErrorCode } from "@/lib/prisma-errors";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";
import type { AdminActionState } from "@/lib/admin-action-state";
import { isManagedUploadUrl, deleteUploadIfUnreferenced } from "@/lib/uploads";

export type ArticleActionState = AdminActionState & {
  savedArticleId?: number;
};

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(191)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const optionalSlugSchema = z
  .string()
  .trim()
  .max(191)
  .transform((value) => value || null)
  .refine((value) => value === null || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value));
const requiredTitleSchema = z.string().trim().min(1).max(191);
const optionalTitleSchema = z
  .string()
  .trim()
  .max(191)
  .transform((value) => value || null);
const requiredExcerptSchema = z.string().trim().min(1).max(16000);
const optionalExcerptSchema = z
  .string()
  .trim()
  .max(16000)
  .transform((value) => value || null);
const requiredContentSchema = z.string().trim().min(1).max(200000);
const optionalContentSchema = z
  .string()
  .trim()
  .max(200000)
  .transform((value) => value || null);
const optionalCoverSchema = z
  .union([z.literal(""), z.string().refine(isManagedUploadUrl)])
  .transform((value) => value || null);
const optionalIdSchema = z
  .union([z.literal(""), z.string().regex(/^[1-9]\d*$/)])
  .transform((value) => (value === "" ? undefined : Number(value)))
  .refine(
    (value) => value === undefined || (Number.isSafeInteger(value) && value <= 2147483647),
  );
const checkboxSchema = z
  .union([z.literal(""), z.literal("on")])
  .transform((value) => value === "on");
const articleSchema = z.object({
  id: optionalIdSchema,
  slugIdn: slugSchema,
  slugEn: optionalSlugSchema,
  titleIdn: requiredTitleSchema,
  titleEn: optionalTitleSchema,
  excerptIdn: requiredExcerptSchema,
  excerptEn: optionalExcerptSchema,
  contentIdn: requiredContentSchema,
  contentEn: optionalContentSchema,
  coverUrl: optionalCoverSchema,
  isPublished: checkboxSchema,
});

function getArticleFormData(formData: FormData) {
  return {
    id: formData.get("id") ?? "",
    slugIdn: formData.get("slugIdn"),
    slugEn: formData.get("slugEn") ?? "",
    titleIdn: formData.get("titleIdn"),
    titleEn: formData.get("titleEn") ?? "",
    excerptIdn: formData.get("excerptIdn"),
    excerptEn: formData.get("excerptEn") ?? "",
    contentIdn: formData.get("contentIdn"),
    contentEn: formData.get("contentEn") ?? "",
    coverUrl: formData.get("coverUrl") ?? "",
    isPublished: formData.get("isPublished") ?? "",
  };
}

function revalidateArticlePages(): void {
  revalidatePath("/admin/articles");
  revalidatePath("/id/articles");
  revalidatePath("/en/articles");
  revalidatePath("/id/articles/[slug]", "page");
  revalidatePath("/en/articles/[slug]", "page");
  revalidatePath("/sitemap.xml");
}

export async function saveArticleAction(
  _previousState: ArticleActionState,
  formData: FormData,
): Promise<ArticleActionState> {
  const admin = await requireAdmin();
  const parsed = articleSchema.safeParse(getArticleFormData(formData));
  if (!parsed.success) {
    return {
      kind: "error",
      message: "Periksa kembali slug, judul, ringkasan, dan isi artikel.",
    };
  }

  const { id, isPublished, ...articleData } = parsed.data;
  const existingArticle =
    id === undefined
      ? null
      : await prisma.article.findUnique({
          where: { id },
          select: { id: true, coverUrl: true, publishedAt: true },
        });

  if (id !== undefined && !existingArticle) {
    return { kind: "error", message: "Artikel tidak ditemukan." };
  }

  let savedArticleId: number;
  try {
    const savedArticle =
      id === undefined
        ? await prisma.article.create({
            data: {
              ...articleData,
              authorId: admin.id,
              isPublished,
              publishedAt: isPublished ? new Date() : null,
            },
            select: { id: true },
          })
        : await prisma.article.update({
            where: { id },
            data: {
              ...articleData,
              isPublished,
              publishedAt: isPublished
                ? (existingArticle?.publishedAt ?? new Date())
                : null,
            },
            select: { id: true },
          });
    savedArticleId = savedArticle.id;
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return {
        kind: "error",
        message: "Slug artikel Indonesia atau English sudah digunakan.",
      };
    }
    if (isPrismaErrorCode(error, "P2025")) {
      return { kind: "error", message: "Artikel tidak ditemukan." };
    }

    throw error;
  }

  revalidateArticlePages();

  if (
    existingArticle?.coverUrl &&
    existingArticle.coverUrl !== articleData.coverUrl
  ) {
    await deleteUploadIfUnreferenced(existingArticle.coverUrl);
  }

  return {
    kind: "success",
    message: "Artikel berhasil disimpan.",
    savedArticleId,
  };
}

export async function deleteArticleAction(
  _previousState: ArticleActionState,
  formData: FormData,
): Promise<ArticleActionState> {
  await requireAdmin();

  const id = z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.number().int().min(1).max(2147483647))
    .safeParse(formData.get("id"));
  if (!id.success) {
    return { kind: "error", message: "ID artikel tidak valid." };
  }

  const article = await prisma.article.findUnique({
    where: { id: id.data },
    select: { id: true, coverUrl: true },
  });
  if (!article) {
    return { kind: "error", message: "Artikel tidak ditemukan." };
  }

  try {
    await prisma.article.delete({ where: { id: article.id } });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      return { kind: "error", message: "Artikel tidak ditemukan." };
    }

    throw error;
  }

  revalidateArticlePages();
  if (article.coverUrl) {
    await deleteUploadIfUnreferenced(article.coverUrl);
  }

  redirect("/admin/articles?deleted=1");
}

export async function resolveArticleLocalePath(
  slug: string,
  sourceLocale: "id" | "en",
  targetLocale: "id" | "en",
): Promise<string> {
  const parsed = z
    .object({
      slug: z.string().trim().min(1).max(191).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      sourceLocale: z.enum(["id", "en"]),
      targetLocale: z.enum(["id", "en"]),
    })
    .safeParse({ slug, sourceLocale, targetLocale });

  if (!parsed.success) {
    throw new Error("Unable to resolve the requested article language.");
  }

  const article = await prisma.article.findFirst({
    where: {
      isPublished: true,
      ...(parsed.data.sourceLocale === "id"
        ? { slugIdn: parsed.data.slug }
        : { slugEn: parsed.data.slug }),
    },
    select: {
      slugIdn: true,
      slugEn: true,
      titleEn: true,
      contentEn: true,
    },
  });

  if (!article) {
    return "/articles";
  }

  if (parsed.data.targetLocale === "en") {
    return hasEnglishArticleContent(article)
      ? `/articles/${article.slugEn}`
      : "/articles";
  }

  return `/articles/${article.slugIdn}`;
}

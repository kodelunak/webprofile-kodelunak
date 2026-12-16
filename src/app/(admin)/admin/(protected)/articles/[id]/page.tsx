import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArticleForm, type ArticleFormData } from "../article-form";
import { prisma } from "@/lib/prisma";

type EditArticlePageProps = {
  params: Promise<{ id: string }>;
};

export default function EditArticlePage({ params }: EditArticlePageProps) {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-slate-600" role="status">
          Memuat artikel...
        </p>
      }
    >
      <EditArticleContent params={params} />
    </Suspense>
  );
}

async function EditArticleContent({ params }: EditArticlePageProps) {
  const { id: rawId } = await params;
  const id = Number(rawId);

  if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(id) || id > 2147483647) {
    notFound();
  }

  await connection();
  const article = await prisma.article.findUnique({ where: { id } });
  if (!article) {
    notFound();
  }

  const formArticle: ArticleFormData = {
    id: article.id,
    slugIdn: article.slugIdn,
    slugEn: article.slugEn,
    titleIdn: article.titleIdn,
    titleEn: article.titleEn,
    excerptIdn: article.excerptIdn,
    excerptEn: article.excerptEn,
    contentIdn: article.contentIdn,
    contentEn: article.contentEn,
    coverUrl: article.coverUrl,
    isPublished: article.isPublished,
  };

  return (
    <section className="space-y-6">
      <header>
        <Link
          className="text-sm font-medium text-blue-800 hover:underline"
          href="/admin/articles"
        >
          ← Kembali ke artikel
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-slate-900">
          Edit artikel: {article.titleIdn}
        </h1>
      </header>
      <ArticleForm article={formArticle} />
    </section>
  );
}

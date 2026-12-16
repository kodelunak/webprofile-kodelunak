import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { deleteArticleAction } from "@/actions/articles";
import { DeleteConfirmForm } from "@/components/admin/delete-confirm-form";
import { prisma } from "@/lib/prisma";

export default function ArticlesAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-slate-600" role="status">
          Memuat artikel...
        </p>
      }
    >
      <ArticlesAdminContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ArticlesAdminContent({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string | string[] }>;
}) {
  await connection();
  const [{ deleted }, articles] = await Promise.all([
    searchParams,
    prisma.article.findMany({
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      include: { author: { select: { name: true } } },
    }),
  ]);

  return (
    <section className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Artikel</h1>
          <p className="mt-2 text-slate-600">
            Tulis, pratinjau, dan publikasikan artikel dalam Markdown.
          </p>
        </div>
        <Link
          className="rounded-md bg-blue-800 px-4 py-2 font-medium text-white hover:bg-blue-900"
          href="/admin/articles/new"
        >
          Tambah artikel
        </Link>
      </header>

      {deleted === "1" ? (
        <p aria-live="polite" className="text-sm text-green-700" role="status">
          Artikel berhasil dihapus.
        </p>
      ) : null}

      <h2 className="text-lg font-semibold text-slate-900">
        Daftar artikel ({articles.length})
      </h2>
      {articles.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-6 text-slate-600">
          Belum ada artikel.
        </p>
      ) : (
        <div className="space-y-4">
          {articles.map((article) => (
            <article
              className="space-y-3 rounded-lg border border-slate-200 bg-white p-5"
              key={article.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-600">
                    {article.isPublished ? "Dipublikasikan" : "Draft"} · Penulis{" "}
                    {article.author.name}
                    {article.publishedAt
                      ? ` · ${new Intl.DateTimeFormat("id-ID", {
                          dateStyle: "long",
                        }).format(article.publishedAt)}`
                      : ""}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-slate-900">
                    {article.titleIdn}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    /id/articles/{article.slugIdn}
                  </p>
                </div>
                <Link
                  className="font-medium text-blue-800 underline"
                  href={`/admin/articles/${article.id}`}
                >
                  Edit
                </Link>
              </div>
              <p className="line-clamp-2 text-slate-700">{article.excerptIdn}</p>
              <DeleteConfirmForm
                action={deleteArticleAction}
                id={article.id}
                prompt={`Hapus artikel "${article.titleIdn}"?`}
              />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

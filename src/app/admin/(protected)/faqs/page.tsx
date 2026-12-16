import { connection } from "next/server";
import { deleteFaqAction } from "@/actions/faqs";
import { DeleteConfirmForm } from "@/components/admin/delete-confirm-form";
import { FaqForm } from "./faq-form";
import { prisma } from "@/lib/prisma";

export default async function FaqsPage({
  searchParams,
}: PageProps<"/admin/faqs">) {
  await connection();
  const { deleted } = await searchParams;
  const faqs = await prisma.faq.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });

  return (
    <section className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">FAQ</h1>
        <p className="mt-2 text-slate-600">
          Kelola pertanyaan umum dalam bahasa Indonesia dan English.
        </p>
      </header>
      {deleted === "1" ? (
        <p aria-live="polite" className="text-sm text-green-700" role="status">
          FAQ berhasil dihapus.
        </p>
      ) : null}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Tambah FAQ</h2>
        <FaqForm />
      </div>
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Daftar FAQ ({faqs.length})
        </h2>
        {faqs.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-6 text-slate-600">
            Belum ada FAQ.
          </p>
        ) : (
          faqs.map((faq) => (
            <article
              className="space-y-4 rounded-lg border border-slate-200 bg-white p-5"
              key={faq.id}
            >
              <p className="text-sm text-slate-600">
                {faq.isPublished ? "Dipublikasikan" : "Draft"} · Urutan {faq.sortOrder}
              </p>
              <FaqForm faq={faq} />
              <DeleteConfirmForm
                action={deleteFaqAction}
                id={faq.id}
                prompt={`Hapus FAQ "${faq.questionIdn}"?`}
              />
            </article>
          ))
        )}
      </div>
    </section>
  );
}

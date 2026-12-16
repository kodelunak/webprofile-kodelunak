import { connection } from "next/server";
import { deleteTestimonialAction } from "@/actions/testimonials";
import { DeleteConfirmForm } from "@/components/admin/delete-confirm-form";
import { TestimonialForm } from "./testimonial-form";
import { prisma } from "@/lib/prisma";

export default async function TestimonialsPage({
  searchParams,
}: PageProps<"/admin/testimonials">) {
  await connection();
  const { deleted } = await searchParams;
  const testimonials = await prisma.testimonial.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });

  return (
    <section className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Testimoni</h1>
        <p className="mt-2 text-slate-600">
          Kelola kutipan klien dan pilih apakah akan dipublikasikan.
        </p>
      </header>
      {deleted === "1" ? (
        <p aria-live="polite" className="text-sm text-green-700" role="status">
          Testimoni berhasil dihapus.
        </p>
      ) : null}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Tambah testimoni
        </h2>
        <TestimonialForm />
      </div>
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Daftar testimoni ({testimonials.length})
        </h2>
        {testimonials.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-6 text-slate-600">
            Belum ada testimoni.
          </p>
        ) : (
          testimonials.map((testimonial) => (
            <article
              className="space-y-4 rounded-lg border border-slate-200 bg-white p-5"
              key={testimonial.id}
            >
              <p className="text-sm text-slate-600">
                {testimonial.isPublished ? "Dipublikasikan" : "Draft"} · Urutan{" "}
                {testimonial.sortOrder}
              </p>
              <TestimonialForm
                testimonial={{
                  ...testimonial,
                  clientRole: testimonial.clientRole ?? "",
                  quoteEn: testimonial.quoteEn ?? "",
                }}
              />
              <DeleteConfirmForm
                action={deleteTestimonialAction}
                id={testimonial.id}
                prompt={`Hapus testimoni dari "${testimonial.clientName}"?`}
              />
            </article>
          ))
        )}
      </div>
    </section>
  );
}

import { deleteTechnologyAction } from "@/actions/technologies";
import { DeleteConfirmForm } from "@/components/admin/delete-confirm-form";
import { TechnologyForm } from "./technology-form";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

export default async function TechnologiesPage({
  searchParams,
}: PageProps<"/admin/technologies">) {
  await connection();
  const { deleted } = await searchParams;
  const technologies = await prisma.technology.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <section className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Teknologi</h1>
        <p className="mt-2 text-slate-600">
          Kelola teknologi yang dapat ditautkan ke proyek.
        </p>
      </header>
      {deleted === "1" ? (
        <p aria-live="polite" className="text-sm text-green-700" role="status">
          Teknologi berhasil dihapus.
        </p>
      ) : null}

      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Tambah teknologi</h2>
        <TechnologyForm />
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Daftar teknologi ({technologies.length})
        </h2>
        {technologies.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-6 text-slate-600">
            Belum ada teknologi.
          </p>
        ) : (
          technologies.map((technology) => (
            <article
              className="space-y-4 rounded-lg border border-slate-200 bg-white p-5"
              key={technology.id}
            >
              <TechnologyForm
                id={technology.id}
                name={technology.name}
                sortOrder={technology.sortOrder}
              />
              <DeleteConfirmForm
                action={deleteTechnologyAction}
                id={technology.id}
                prompt={`Hapus teknologi "${technology.name}"? Tautannya dari proyek juga akan dihapus.`}
              />
            </article>
          ))
        )}
      </div>
    </section>
  );
}

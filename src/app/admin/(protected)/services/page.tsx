import { connection } from "next/server";
import { deleteServiceAction } from "@/actions/services";
import { DeleteConfirmForm } from "@/components/admin/delete-confirm-form";
import { ServiceForm } from "./service-form";
import { prisma } from "@/lib/prisma";

export default async function ServicesPage({
  searchParams,
}: PageProps<"/admin/services">) {
  await connection();
  const { deleted } = await searchParams;
  const services = await prisma.service.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });

  return (
    <section className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Layanan</h1>
        <p className="mt-2 text-slate-600">
          Kelola layanan yang ditampilkan pada profil perusahaan.
        </p>
      </header>
      {deleted === "1" ? (
        <p aria-live="polite" className="text-sm text-green-700" role="status">
          Layanan berhasil dihapus.
        </p>
      ) : null}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Tambah layanan</h2>
        <ServiceForm />
      </div>
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Daftar layanan ({services.length})
        </h2>
        {services.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-6 text-slate-600">
            Belum ada layanan.
          </p>
        ) : (
          services.map((service) => (
            <article
              className="space-y-4 rounded-lg border border-slate-200 bg-white p-5"
              key={service.id}
            >
              <p className="text-sm text-slate-600">
                {service.isPublished ? "Dipublikasikan" : "Draft"} · Urutan{" "}
                {service.sortOrder}
              </p>
              <ServiceForm service={service} />
              <DeleteConfirmForm
                action={deleteServiceAction}
                id={service.id}
                prompt={`Hapus layanan "${service.titleIdn}"?`}
              />
            </article>
          ))
        )}
      </div>
    </section>
  );
}

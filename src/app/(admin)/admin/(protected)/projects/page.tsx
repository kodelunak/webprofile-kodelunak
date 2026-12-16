import Link from "next/link";
import { connection } from "next/server";
import { deleteProjectAction } from "@/actions/projects";
import { DeleteConfirmForm } from "@/components/admin/delete-confirm-form";
import { prisma } from "@/lib/prisma";

export default async function ProjectsPage({
  searchParams,
}: PageProps<"/admin/projects">) {
  await connection();
  const { deleted } = await searchParams;
  const projects = await prisma.project.findMany({
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    include: {
      technologies: {
        orderBy: { technology: { name: "asc" } },
        select: { technology: { select: { name: true } } },
      },
    },
  });

  return (
    <section className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Proyek</h1>
          <p className="mt-2 text-slate-600">
            Kelola studi kasus, galeri, dan teknologi setiap proyek.
          </p>
        </div>
        <Link
          className="rounded-md bg-blue-800 px-4 py-2.5 font-medium text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
          href="/admin/projects/new"
        >
          Tambah proyek
        </Link>
      </header>

      {deleted === "1" ? (
        <p aria-live="polite" className="text-sm text-green-700" role="status">
          Proyek berhasil dihapus.
        </p>
      ) : null}

      {projects.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-6 text-slate-600">
          Belum ada proyek.
        </p>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <article
              className="flex flex-wrap items-start justify-between gap-5 rounded-lg border border-slate-200 bg-white p-5"
              key={project.id}
            >
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold text-slate-900">{project.titleIdn}</h2>
                <p className="mt-1 break-all text-sm text-slate-600">
                  /{project.slug}
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  {project.isPublished ? "Dipublikasikan" : "Draft"}
                  {project.isFeatured ? " · Unggulan" : ""}
                  {" · "}
                  Urutan {project.sortOrder}
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  {project.technologies.length > 0
                    ? project.technologies
                        .map(({ technology }) => technology.name)
                        .join(", ")
                    : "Belum ada teknologi"}
                </p>
              </div>
              <div className="flex flex-wrap items-start gap-3">
                <Link
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  href={`/admin/projects/${project.id}`}
                >
                  Edit
                </Link>
                <DeleteConfirmForm
                  action={deleteProjectAction}
                  id={project.id}
                  prompt={`Hapus proyek "${project.titleIdn}" beserta gambar yang tidak lagi dipakai?`}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

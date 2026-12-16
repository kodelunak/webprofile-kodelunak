import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ProjectForm, type ProjectFormData } from "../project-form";
import { prisma } from "@/lib/prisma";

export default async function EditProjectPage({
  params,
}: PageProps<"/admin/projects/[id]">) {
  const { id: rawId } = await params;
  const id = Number(rawId);

  if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(id) || id > 2147483647) {
    notFound();
  }

  await connection();
  const [project, technologies] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      include: {
        images: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
        technologies: { select: { technologyId: true } },
      },
    }),
    prisma.technology.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
  ]);

  if (!project) {
    notFound();
  }

  const formProject: ProjectFormData = {
    id: project.id,
    slug: project.slug,
    titleIdn: project.titleIdn,
    titleEn: project.titleEn,
    summaryIdn: project.summaryIdn,
    summaryEn: project.summaryEn,
    clientName: project.clientName ?? "",
    problemIdn: project.problemIdn,
    problemEn: project.problemEn,
    solutionIdn: project.solutionIdn,
    solutionEn: project.solutionEn,
    resultIdn: project.resultIdn ?? "",
    resultEn: project.resultEn ?? "",
    thumbnailUrl: project.thumbnailUrl ?? "",
    demoUrl: project.demoUrl ?? "",
    isFeatured: project.isFeatured,
    isPublished: project.isPublished,
    sortOrder: project.sortOrder,
    technologyIds: project.technologies.map(({ technologyId }) => technologyId),
    images: project.images.map((image) => ({
      imageUrl: image.imageUrl,
      captionIdn: image.captionIdn ?? "",
      captionEn: image.captionEn ?? "",
    })),
  };

  return (
    <section className="space-y-6">
      <header>
        <Link
          className="text-sm font-medium text-blue-800 hover:underline"
          href="/admin/projects"
        >
          ← Kembali ke proyek
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-slate-900">
          Edit proyek: {project.titleIdn}
        </h1>
      </header>
      <ProjectForm project={formProject} technologies={technologies} />
    </section>
  );
}

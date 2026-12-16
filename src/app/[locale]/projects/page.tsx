import { getLocale, getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProjectCard } from "@/components/public/project-card";
import { prisma } from "@/lib/prisma";

export default function ProjectsPage() {
  return (
    <Suspense fallback={null}>
      <ProjectsContent />
    </Suspense>
  );
}

async function ProjectsContent() {
  const locale = await getLocale();
  const english = locale === "en";
  const t = await getTranslations("Projects");
  await connection();

  const projects = await prisma.project.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <section className="mx-auto max-w-shell px-5 py-16 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">
        {t("eyebrow")}
      </p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">{t("title")}</h1>
      {projects.length ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              slug={project.slug}
              thumbnailUrl={project.thumbnailUrl}
              title={english ? project.titleEn : project.titleIdn}
              summary={english ? project.summaryEn : project.summaryIdn}
            />
          ))}
        </div>
      ) : (
        <p className="mt-8 text-muted">{t("empty")}</p>
      )}
    </section>
  );
}

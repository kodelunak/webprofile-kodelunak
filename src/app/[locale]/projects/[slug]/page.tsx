import type { Metadata } from "next";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { safeHttpUrl } from "@/lib/public-data";
import { prisma } from "@/lib/prisma";
import { localizedPath } from "@/lib/seo";

export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/projects/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const appLocale = locale === "en" ? "en" : "id";
  await connection();

  const project = await prisma.project.findFirst({
    where: { slug, isPublished: true },
    select: {
      titleIdn: true,
      titleEn: true,
      summaryIdn: true,
      summaryEn: true,
      thumbnailUrl: true,
    },
  });

  if (!project) {
    return {
      title: appLocale === "en" ? "Project not found" : "Proyek tidak ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const title = appLocale === "en" ? project.titleEn : project.titleIdn;
  const description = (
    appLocale === "en" ? project.summaryEn : project.summaryIdn
  ).trim().slice(0, 160);
  const path = localizedPath(appLocale, `/projects/${slug}`);

  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: {
        id: localizedPath("id", `/projects/${slug}`),
        en: localizedPath("en", `/projects/${slug}`),
      },
    },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "KodeLunak",
      locale: appLocale === "id" ? "id_ID" : "en_US",
      type: "website",
      images: [project.thumbnailUrl || "/brand/icon.png"],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const [{ slug }, locale, t, common] = await Promise.all([
    params,
    getLocale(),
    getTranslations("Projects"),
    getTranslations("Common"),
  ]);
  const english = locale === "en";
  await connection();

  const project = await prisma.project.findFirst({
    where: { slug, isPublished: true },
    include: {
      images: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      technologies: {
        orderBy: { technology: { name: "asc" } },
        select: { technology: { select: { name: true } } },
      },
    },
  });

  if (!project) {
    notFound();
  }

  const title = english ? project.titleEn : project.titleIdn;
  const result = english ? project.resultEn : project.resultIdn;
  const demoUrl = safeHttpUrl(project.demoUrl);

  return (
    <article className="mx-auto max-w-shell px-5 py-12 lg:px-8">
      <Link className="font-medium" href="/projects">
        ← {common("backToProjects")}
      </Link>
      <header className="mt-8 max-w-3xl">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          {title}
        </h1>
        <p className="mt-5 text-lg leading-8 text-muted">
          {english ? project.summaryEn : project.summaryIdn}
        </p>
        {demoUrl ? (
          <a
            className="mt-6 inline-flex rounded-full bg-accent px-5 py-3 font-semibold text-accent-foreground no-underline"
            href={demoUrl}
            rel="noreferrer"
            target="_blank"
          >
            {t("visitDemo")}
          </a>
        ) : null}
      </header>

      {project.thumbnailUrl ? (
        <Image
          alt={title}
          className="mt-10 max-h-[34rem] w-full rounded-2xl object-cover"
          height={900}
          loading="eager"
          src={project.thumbnailUrl}
          unoptimized
          width={1440}
        />
      ) : null}

      <div className="mt-12 grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(14rem,1fr)]">
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-semibold">{t("problem")}</h2>
            <p className="mt-3 whitespace-pre-line leading-8 text-muted">
              {english ? project.problemEn : project.problemIdn}
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">{t("solution")}</h2>
            <p className="mt-3 whitespace-pre-line leading-8 text-muted">
              {english ? project.solutionEn : project.solutionIdn}
            </p>
          </section>
          {result?.trim() ? (
            <section>
              <h2 className="text-2xl font-semibold">{t("result")}</h2>
              <p className="mt-3 whitespace-pre-line leading-8 text-muted">
                {result}
              </p>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4">
          {project.clientName ? (
            <section>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
                {t("client")}
              </h2>
              <p className="mt-2 font-medium">{project.clientName}</p>
            </section>
          ) : null}
          {project.technologies.length ? (
            <section>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
                {t("technologies")}
              </h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {project.technologies.map(({ technology }) => (
                  <li
                    className="rounded-full border border-foreground/15 px-3 py-1 text-sm"
                    key={technology.name}
                  >
                    {technology.name}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>

      {project.images.length ? (
        <section className="mt-14">
          <h2 className="text-2xl font-semibold">{t("gallery")}</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {project.images.map((image, index) => {
              const caption = english ? image.captionEn : image.captionIdn;
              return (
                <figure key={image.id}>
                  <Image
                    alt={caption?.trim() || `${title} ${index + 1}`}
                    className="w-full rounded-xl object-cover"
                    height={700}
                    src={image.imageUrl}
                    unoptimized
                    width={1100}
                  />
                  {caption?.trim() ? (
                    <figcaption className="mt-2 text-sm text-muted">
                      {caption}
                    </figcaption>
                  ) : null}
                </figure>
              );
            })}
          </div>
        </section>
      ) : null}
    </article>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { getCompanyProfile, safeHttpUrl, whatsappHref } from "@/lib/public-data";
import { prisma } from "@/lib/prisma";
import { ProjectCard } from "@/components/public/project-card";
import { localizedPath } from "@/lib/seo";

const workflow = [
  "discussion",
  "proposal",
  "design",
  "development",
  "handover",
] as const;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const [{ locale }, t] = await Promise.all([
    params,
    getTranslations("Home"),
  ]);
  const appLocale = locale === "en" ? "en" : "id";
  const path = localizedPath(appLocale, "/");
  const title = t("metaTitle");
  const description = t("metaDescription");

  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: {
        id: localizedPath("id", "/"),
        en: localizedPath("en", "/"),
      },
    },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "KodeLunak",
      locale: appLocale === "id" ? "id_ID" : "en_US",
      type: "website",
      images: ["/brand/icon.png"],
    },
  };
}

export default function PublicHomePage() {
  return (
    <Suspense fallback={null}>
      <PublicHomeContent />
    </Suspense>
  );
}

async function PublicHomeContent() {
  const locale = await getLocale();
  const english = locale === "en";
  const t = await getTranslations("Home");
  const common = await getTranslations("Common");
  await connection();

  const [profile, services, projects, members, allTestimonials, faqs] =
    await Promise.all([
      getCompanyProfile(),
      prisma.service.findMany({
        where: { isPublished: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
      prisma.project.findMany({
        where: { isPublished: true, isFeatured: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        take: 4,
      }),
      prisma.teamMember.findMany({
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
      prisma.testimonial.findMany({
        where: { isPublished: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
      prisma.faq.findMany({
        where: { isPublished: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
    ]);

  const testimonials = allTestimonials.filter(
    (item) => !english || Boolean(item.quoteEn?.trim()),
  );
  const headline = english ? profile.headlineEn : profile.headlineIdn;
  const subheadline = english ? profile.subheadlineEn : profile.subheadlineIdn;
  const waLink = whatsappHref(profile.whatsapp);
  const contactLinks = [
    profile.email
      ? { label: "Email", href: `mailto:${profile.email}` }
      : null,
    waLink ? { label: "WhatsApp", href: waLink } : null,
    profile.instagramUrl
      ? { label: "Instagram", href: safeHttpUrl(profile.instagramUrl) }
      : null,
    profile.linkedinUrl
      ? { label: "LinkedIn", href: safeHttpUrl(profile.linkedinUrl) }
      : null,
    profile.githubUrl
      ? { label: "GitHub", href: safeHttpUrl(profile.githubUrl) }
      : null,
  ].filter((item): item is { label: string; href: string } => Boolean(item?.href));

  return (
    <>
      <section className="mx-auto max-w-shell px-5 pb-20 pt-16 sm:pb-28 sm:pt-24 lg:px-8">
        <div className="max-w-3xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-muted">
            {t("eyebrow")}
          </p>
          <span aria-hidden="true" className="hero-accent mb-6" />
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
            {headline?.trim() || t("heroTitle")}
          </h1>
          {subheadline?.trim() ? (
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">
              {subheadline}
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            {waLink ? (
              <a
                className="rounded-full bg-accent px-5 py-3 font-semibold text-accent-foreground no-underline hover:opacity-90"
                href={waLink}
                rel="noreferrer"
                target="_blank"
              >
                {common("consultWhatsapp")}
              </a>
            ) : null}
            <Link
              className="rounded-full border border-foreground/25 px-5 py-3 font-semibold no-underline hover:border-accent hover:text-accent"
              href="/projects"
            >
              {common("viewPortfolio")}
            </Link>
          </div>
        </div>
      </section>

      {services.length ? (
        <section
          className="border-y border-foreground/10 bg-foreground/[0.025]"
          id="services"
        >
          <div className="mx-auto max-w-shell px-5 py-16 lg:px-8">
            <SectionHeading eyebrow={t("servicesEyebrow")} title={t("servicesTitle")} />
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <article
                  className="rounded-2xl border border-foreground/10 bg-background p-6"
                  key={service.id}
                >
                  <h3 className="text-xl font-semibold">
                    {english ? service.titleEn : service.titleIdn}
                  </h3>
                  <p className="mt-3 leading-7 text-muted">
                    {english ? service.descriptionEn : service.descriptionIdn}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {projects.length ? (
        <section className="mx-auto max-w-shell px-5 py-16 lg:px-8">
          <SectionHeading eyebrow={t("portfolioEyebrow")} title={t("portfolioTitle")} />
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
          <Link className="mt-8 inline-flex font-semibold" href="/projects">
            {t("allProjects")}
          </Link>
        </section>
      ) : null}

      <section className="border-y border-foreground/10 bg-foreground/[0.025]">
        <div className="mx-auto max-w-shell px-5 py-16 lg:px-8">
          <SectionHeading eyebrow={t("processEyebrow")} title={t("processTitle")} />
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {workflow.map((step, index) => (
              <li
                className="rounded-2xl border border-foreground/10 bg-background p-5"
                key={step}
              >
                <span className="text-sm font-semibold text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-semibold">{t(`processSteps.${step}`)}</h3>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {members.length ? (
        <section className="mx-auto max-w-shell px-5 py-16 lg:px-8">
          <SectionHeading eyebrow={t("teamEyebrow")} title={t("teamTitle")} />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => {
              const bio = english ? member.bioEn : member.bioIdn;
              return (
                <article
                  className="overflow-hidden rounded-2xl border border-foreground/10"
                  key={member.id}
                >
                  {member.photoUrl ? (
                    <Image
                      alt={member.name}
                      className="h-64 w-full object-cover"
                      height={512}
                      src={member.photoUrl}
                      unoptimized
                      width={512}
                    />
                  ) : null}
                  <div className="p-5">
                    <h3 className="text-lg font-semibold">{member.name}</h3>
                    <p className="mt-1 text-sm font-medium text-accent">
                      {english ? member.roleEn : member.roleIdn}
                    </p>
                    {bio.trim() ? (
                      <p className="mt-3 leading-7 text-muted">{bio}</p>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {testimonials.length ? (
        <section className="border-y border-foreground/10 bg-foreground/[0.025]">
          <div className="mx-auto max-w-shell px-5 py-16 lg:px-8">
            <SectionHeading
              eyebrow={t("testimonialsEyebrow")}
              title={t("testimonialsTitle")}
            />
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {testimonials.map((item) => (
                <figure
                  className="rounded-2xl border border-foreground/10 bg-background p-6"
                  key={item.id}
                >
                  <blockquote className="leading-7">
                    “{english ? item.quoteEn : item.quoteIdn}”
                  </blockquote>
                  <figcaption className="mt-5">
                    <span className="font-semibold">{item.clientName}</span>
                    {item.clientRole ? (
                      <span className="text-muted"> · {item.clientRole}</span>
                    ) : null}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {faqs.length ? (
        <section className="mx-auto max-w-shell px-5 py-16 lg:px-8">
          <SectionHeading eyebrow={t("faqEyebrow")} title={t("faqTitle")} />
          <div className="mt-8 divide-y divide-foreground/10 border-y border-foreground/10">
            {faqs.map((faq) => (
              <details className="py-5" key={faq.id}>
                <summary className="cursor-pointer font-semibold">
                  {english ? faq.questionEn : faq.questionIdn}
                </summary>
                <p className="mt-3 leading-7 text-muted">
                  {english ? faq.answerEn : faq.answerIdn}
                </p>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      {contactLinks.length ? (
        <section className="border-y border-foreground/10 bg-foreground/[0.025]" id="contact">
          <div className="mx-auto max-w-shell px-5 py-16 lg:px-8">
            <SectionHeading
              eyebrow={t("contactEyebrow")}
              title={t("contactTitle")}
            />
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
              {contactLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    rel={item.href.startsWith("mailto:") ? undefined : "noreferrer"}
                    target={item.href.startsWith("mailto:") ? undefined : "_blank"}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <header>
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h2>
    </header>
  );
}

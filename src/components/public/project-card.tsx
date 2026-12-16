import Image from "next/image";
import { Link } from "@/i18n/navigation";

export function ProjectCard({
  slug,
  thumbnailUrl,
  title,
  summary,
}: {
  slug: string;
  thumbnailUrl: string | null;
  title: string;
  summary: string;
}) {
  return (
    <article className="overflow-hidden rounded-2xl border border-foreground/10">
      <Link
        aria-label={title}
        className="block no-underline"
        href={`/projects/${slug}`}
      >
        {thumbnailUrl ? (
          <Image
            alt=""
            className="aspect-[16/10] w-full object-cover"
            height={640}
            src={thumbnailUrl}
            unoptimized
            width={1024}
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex aspect-[16/10] items-center justify-center bg-foreground/[0.04] text-5xl font-semibold text-muted"
          >
            K
          </div>
        )}
        <div className="p-5">
          <h3 className="text-xl font-semibold">{title}</h3>
          <p className="mt-2 leading-7 text-muted">{summary}</p>
        </div>
      </Link>
    </article>
  );
}

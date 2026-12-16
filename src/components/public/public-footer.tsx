import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function PublicFooter({ siteName }: { siteName: string }) {
  const t = await getTranslations("Navigation");

  return (
    <footer className="border-t border-foreground/10">
      <div className="mx-auto flex max-w-shell flex-wrap items-center justify-between gap-4 px-5 py-8 lg:px-8">
        <Link className="flex items-center gap-3 no-underline" href="/">
          <Image
            alt=""
            className="size-8 object-contain"
            height={36}
            src="/brand/icon.png"
            width={36}
          />
          <span className="font-semibold">{siteName}</span>
        </Link>
        <Link className="text-sm no-underline hover:text-accent" href="/projects">
          {t("portfolio")}
        </Link>
      </div>
    </footer>
  );
}

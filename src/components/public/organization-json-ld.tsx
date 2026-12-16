import type { CompanyProfile } from "@/generated/prisma/client";
import { JsonLd } from "@/components/public/json-ld";
import { safeHttpUrl } from "@/lib/public-data";
import { getSiteUrl } from "@/lib/seo";

export function OrganizationJsonLd({
  profile,
}: {
  profile: CompanyProfile;
}) {
  const sameAs = [
    profile.instagramUrl,
    profile.linkedinUrl,
    profile.githubUrl,
  ]
    .map(safeHttpUrl)
    .filter((url): url is string => url !== null);
  const siteUrl = getSiteUrl().toString();

  return (
    <JsonLd
      value={{
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${siteUrl}#organization`,
        name: profile.name,
        url: siteUrl,
        ...(profile.email ? { email: profile.email } : {}),
        ...(sameAs.length ? { sameAs } : {}),
      }}
    />
  );
}

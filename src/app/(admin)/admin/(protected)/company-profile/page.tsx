import { connection } from "next/server";
import { CompanyProfileForm } from "./company-profile-form";
import { prisma } from "@/lib/prisma";

export default async function CompanyProfilePage() {
  await connection();
  const profile = await prisma.companyProfile.findUnique({ where: { id: 1 } });

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Profil perusahaan</h1>
        <p className="mt-2 text-slate-600">
          Perbarui identitas, headline, kontak, dan tautan sosial KodeLunak.
        </p>
      </header>
      <CompanyProfileForm
        profile={{
          name: profile?.name ?? "",
          headlineIdn: profile?.headlineIdn ?? "",
          headlineEn: profile?.headlineEn ?? "",
          subheadlineIdn: profile?.subheadlineIdn ?? "",
          subheadlineEn: profile?.subheadlineEn ?? "",
          email: profile?.email ?? "",
          whatsapp: profile?.whatsapp ?? "",
          instagramUrl: profile?.instagramUrl ?? "",
          linkedinUrl: profile?.linkedinUrl ?? "",
          githubUrl: profile?.githubUrl ?? "",
        }}
      />
    </section>
  );
}

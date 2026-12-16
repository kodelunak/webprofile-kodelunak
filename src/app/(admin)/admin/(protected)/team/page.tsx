import { connection } from "next/server";
import { deleteTeamMemberAction } from "@/actions/team-members";
import { DeleteConfirmForm } from "@/components/admin/delete-confirm-form";
import { TeamMemberForm } from "./team-member-form";
import { prisma } from "@/lib/prisma";

export default async function TeamPage({
  searchParams,
}: PageProps<"/admin/team">) {
  await connection();
  const { deleted } = await searchParams;
  const members = await prisma.teamMember.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });

  return (
    <section className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Tim</h1>
        <p className="mt-2 text-slate-600">
          Kelola profil anggota tim dalam bahasa Indonesia dan English.
        </p>
      </header>
      {deleted === "1" ? (
        <p aria-live="polite" className="text-sm text-green-700" role="status">
          Anggota tim berhasil dihapus.
        </p>
      ) : null}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Tambah anggota tim
        </h2>
        <TeamMemberForm />
      </div>
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Daftar anggota ({members.length})
        </h2>
        {members.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-6 text-slate-600">
            Belum ada anggota tim.
          </p>
        ) : (
          members.map((member) => (
            <article
              className="space-y-4 rounded-lg border border-slate-200 bg-white p-5"
              key={member.id}
            >
              <TeamMemberForm
                member={{
                  ...member,
                  photoUrl: member.photoUrl ?? "",
                  linkedinUrl: member.linkedinUrl ?? "",
                  githubUrl: member.githubUrl ?? "",
                }}
              />
              <DeleteConfirmForm
                action={deleteTeamMemberAction}
                id={member.id}
                prompt={`Hapus anggota tim "${member.name}"?`}
              />
            </article>
          ))
        )}
      </div>
    </section>
  );
}

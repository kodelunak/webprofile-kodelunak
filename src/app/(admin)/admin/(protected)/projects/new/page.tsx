import Link from "next/link";
import { connection } from "next/server";
import { ProjectForm } from "../project-form";
import { prisma } from "@/lib/prisma";

export default async function NewProjectPage() {
  await connection();
  const technologies = await prisma.technology.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true },
  });

  return (
    <section className="space-y-6">
      <header>
        <Link
          className="text-sm font-medium text-blue-800 hover:underline"
          href="/admin/projects"
        >
          ← Kembali ke proyek
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-slate-900">Tambah proyek</h1>
      </header>
      <ProjectForm technologies={technologies} />
    </section>
  );
}

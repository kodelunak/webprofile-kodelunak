import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { signOutAction } from "@/actions/auth";
import { requireAdmin } from "@/lib/auth/require-admin";

export default function ProtectedAdminLayout({
  children,
}: LayoutProps<"/admin">) {
  return (
    <Suspense
      fallback={
        <main className="p-8" role="status">
          Memuat panel admin...
        </main>
      }
    >
      <AuthenticatedAdmin>{children}</AuthenticatedAdmin>
    </Suspense>
  );
}

async function AuthenticatedAdmin({ children }: { children: ReactNode }) {
  const user = await requireAdmin();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex flex-col gap-3 border-b border-slate-200 bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-slate-900">Panel Admin</p>
          <p className="text-sm text-slate-600">{user.name}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <nav aria-label="Navigasi admin" className="flex flex-wrap gap-x-3 gap-y-2 text-sm">
            <Link
              className="font-medium text-blue-800 hover:underline"
              href="/admin/company-profile"
            >
              Profil
            </Link>
            <Link
              className="font-medium text-blue-800 hover:underline"
              href="/admin/services"
            >
              Layanan
            </Link>
            <Link
              className="font-medium text-blue-800 hover:underline"
              href="/admin/projects"
            >
              Proyek
            </Link>
            <Link
              className="font-medium text-blue-800 hover:underline"
              href="/admin/articles"
            >
              Artikel
            </Link>
            <Link
              className="font-medium text-blue-800 hover:underline"
              href="/admin/technologies"
            >
              Teknologi
            </Link>
            <Link
              className="font-medium text-blue-800 hover:underline"
              href="/admin/team"
            >
              Tim
            </Link>
            <Link
              className="font-medium text-blue-800 hover:underline"
              href="/admin/testimonials"
            >
              Testimoni
            </Link>
            <Link
              className="font-medium text-blue-800 hover:underline"
              href="/admin/faqs"
            >
              FAQ
            </Link>
          </nav>
          <form action={signOutAction}>
            <button
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
              type="submit"
            >
              Keluar
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-6 py-10">{children}</main>
    </div>
  );
}

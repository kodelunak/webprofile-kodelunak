import Link from "next/link";
import { ArticleForm } from "../article-form";

export default function NewArticlePage() {
  return (
    <section className="space-y-6">
      <header>
        <Link
          className="text-sm font-medium text-blue-800 hover:underline"
          href="/admin/articles"
        >
          ← Kembali ke artikel
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-slate-900">Tambah artikel</h1>
        <p className="mt-2 text-sm text-slate-600">
          Penulis akan diisi otomatis dari akun admin yang sedang login.
        </p>
      </header>
      <ArticleForm />
    </section>
  );
}

import Link from "next/link";

export default function AdminNotFound() {
  return (
    <main className="mx-auto max-w-shell px-5 py-20 text-center">
      <h1 className="text-3xl font-semibold">Halaman admin tidak ditemukan</h1>
      <Link className="mt-6 inline-block" href="/admin">
        Kembali ke panel admin
      </Link>
    </main>
  );
}

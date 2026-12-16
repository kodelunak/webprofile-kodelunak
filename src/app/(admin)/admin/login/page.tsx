import Image from "next/image";
import { LoginForm } from "./login-form";

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-8 flex justify-center">
          <Image
            src="/brand/logo.png"
            alt=""
            width={160}
            height={160}
            priority
            className="h-24 w-24 object-contain"
          />
        </div>
        <h1 className="mb-6 text-center text-2xl font-semibold text-slate-900">
          Masuk ke panel admin
        </h1>
        <LoginForm />
      </section>
    </main>
  );
}

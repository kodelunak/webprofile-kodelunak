const products = [
  {
    title: "Company Profile",
    description:
      "Website bisnis yang cepat, rapi, dan mudah dikembangkan untuk kebutuhan branding serta lead generation.",
  },
  {
    title: "Dashboard Operasional",
    description:
      "Panel admin, reporting, approval flow, dan monitoring aktivitas untuk tim internal.",
  },
  {
    title: "Aplikasi Marketplace",
    description:
      "Katalog produk, checkout, manajemen order, dan integrasi payment sesuai model bisnis.",
  },
  {
    title: "Integrasi Sistem",
    description:
      "Sinkronisasi data antar aplikasi, API middleware, webhook, dan otomasi proses manual.",
  },
];

const portfolio = [
  {
    name: "Nusa Retail Hub",
    type: "ERP ringan untuk distribusi",
    result: "Stok cabang, invoice, dan laporan penjualan jadi satu alur kerja.",
  },
  {
    name: "Medika Visit",
    type: "Booking dan rekam kunjungan",
    result: "Pasien bisa reservasi online, admin memantau jadwal dari dashboard.",
  },
  {
    name: "Loka Academy",
    type: "Learning management system",
    result: "Kelas, modul, sertifikat, dan pembayaran kursus tersusun otomatis.",
  },
];

const packages = [
  {
    name: "Starter",
    price: "Rp8 juta",
    benefits: ["Landing page 5 section", "Responsive design", "Form CTA", "Deploy awal"],
  },
  {
    name: "Growth",
    price: "Rp25 juta",
    highlight: true,
    benefits: ["Website multi halaman", "Dashboard admin dasar", "CMS-ready structure", "SEO teknis"],
  },
  {
    name: "Custom",
    price: "Mulai Rp50 juta",
    benefits: ["Discovery workshop", "Integrasi API", "Role permission", "Support launching"],
  },
];

const team = [
  { name: "Raka Pradipta", role: "Product & System Analyst", initial: "R" },
  { name: "Dina Maharani", role: "Frontend Engineer", initial: "D" },
  { name: "Arman Wijaya", role: "Backend & DevOps Engineer", initial: "A" },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f4ef] text-[#1d1d1b]">
      <header className="border-b border-[#ded7ca] bg-[#f7f4ef]/95">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <a href="#top" className="text-lg font-bold tracking-[0.18em] text-[#1f4d45]">
            KODELUNAK
          </a>
          <div className="hidden items-center gap-7 text-sm font-medium text-[#515047] md:flex">
            <a href="#katalog">Katalog</a>
            <a href="#portfolio">Portofolio</a>
            <a href="#paket">Paket</a>
            <a href="#tim">Tim</a>
          </div>
          <a
            href="#paket"
            className="rounded-full bg-[#1f4d45] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173a34]"
          >
            Konsultasi
          </a>
        </nav>
      </header>

      <section id="top" className="relative">
        <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(31,77,69,0.14),transparent_42%),radial-gradient(circle_at_82%_22%,rgba(223,92,54,0.18),transparent_30%)]" />
        <div className="relative mx-auto grid min-h-[calc(100vh-82px)] max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="mb-5 inline-flex rounded-full border border-[#b9ab98] px-4 py-2 text-sm font-semibold text-[#6f4b2f]">
              Software consultant untuk bisnis yang butuh sistem jelas
            </p>
            <h1 className="max-w-3xl text-5xl font-black leading-[1.03] text-[#1f4d45] sm:text-6xl lg:text-7xl">
              Build software yang rapih, scalable, dan enak dipakai.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#545148]">
              Kami membantu bisnis merancang, membangun, dan merawat aplikasi web
              mulai dari company profile, dashboard internal, marketplace, sampai
              integrasi sistem.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#katalog"
                className="rounded-full bg-[#df5c36] px-6 py-4 text-center text-sm font-bold text-white shadow-sm transition hover:bg-[#c94f2f]"
              >
                Lihat Katalog
              </a>
              <a
                href="#portfolio"
                className="rounded-full border border-[#1f4d45] px-6 py-4 text-center text-sm font-bold text-[#1f4d45] transition hover:bg-[#1f4d45] hover:text-white"
              >
                Cek Project
              </a>
            </div>
          </div>

          <div className="relative min-h-[430px] overflow-hidden rounded-[8px] bg-[#213f3a] p-6 text-white shadow-2xl shadow-[#1f4d45]/20">
            <div className="grid gap-4">
              <div className="rounded-[8px] bg-white/10 p-5 backdrop-blur">
                <p className="text-sm text-[#cfded9]">Sprint aktif</p>
                <div className="mt-4 h-3 rounded-full bg-white/20">
                  <div className="h-3 w-3/4 rounded-full bg-[#df5c36]" />
                </div>
                <p className="mt-4 text-3xl font-black">72%</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-[8px] bg-[#f7f4ef] p-5 text-[#1d1d1b]">
                  <p className="text-sm text-[#6d685f]">Delivery</p>
                  <p className="mt-3 text-2xl font-black">Agile</p>
                </div>
                <div className="rounded-[8px] bg-[#df5c36] p-5">
                  <p className="text-sm text-white/80">Stack</p>
                  <p className="mt-3 text-2xl font-black">Modern</p>
                </div>
              </div>
              <div className="rounded-[8px] border border-white/15 p-5">
                <p className="text-sm text-[#cfded9]">CMS-ready content model</p>
                <div className="mt-4 grid gap-3">
                  {["Products", "Portfolio", "Pricing", "Team"].map((item) => (
                    <div key={item} className="flex items-center justify-between rounded-[8px] bg-white/10 px-4 py-3">
                      <span>{item}</span>
                      <span className="h-2 w-2 rounded-full bg-[#df5c36]" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="katalog" className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionTitle eyebrow="Product / Katalog" title="Program yang bisa kami buat" />
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <article key={product.title} className="rounded-[8px] border border-[#ded7ca] p-6">
                <div className="mb-8 h-12 w-12 rounded-[8px] bg-[#1f4d45] text-center text-2xl font-black leading-[48px] text-white">
                  {product.title.charAt(0)}
                </div>
                <h3 className="text-xl font-black text-[#1f4d45]">{product.title}</h3>
                <p className="mt-4 leading-7 text-[#5d5a52]">{product.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="portfolio" className="bg-[#eef3f0] py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionTitle eyebrow="Portofolio" title="Project yang sudah kami selesaikan" />
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {portfolio.map((item) => (
              <article key={item.name} className="rounded-[8px] bg-white p-6 shadow-sm">
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#df5c36]">{item.type}</p>
                <h3 className="mt-4 text-2xl font-black text-[#1f4d45]">{item.name}</h3>
                <p className="mt-5 leading-7 text-[#5d5a52]">{item.result}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="paket" className="bg-[#f7f4ef] py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionTitle eyebrow="Paket" title="Pilih penawaran sesuai fase bisnis" />
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {packages.map((pack) => (
              <article
                key={pack.name}
                className={`rounded-[8px] border p-6 ${
                  pack.highlight
                    ? "border-[#1f4d45] bg-[#1f4d45] text-white shadow-xl shadow-[#1f4d45]/20"
                    : "border-[#ded7ca] bg-white"
                }`}
              >
                <h3 className="text-2xl font-black">{pack.name}</h3>
                <p className={`mt-4 text-4xl font-black ${pack.highlight ? "text-white" : "text-[#1f4d45]"}`}>
                  {pack.price}
                </p>
                <ul className="mt-8 space-y-4">
                  {pack.benefits.map((benefit) => (
                    <li key={benefit} className="flex gap-3">
                      <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${pack.highlight ? "bg-[#df5c36]" : "bg-[#1f4d45]"}`} />
                      <span className={pack.highlight ? "text-[#e5efec]" : "text-[#5d5a52]"}>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="tim" className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionTitle eyebrow="Tim" title="Tiga orang inti, satu ritme delivery" />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {team.map((member) => (
              <article key={member.name} className="rounded-[8px] border border-[#ded7ca] p-6 text-center">
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#df5c36] text-4xl font-black text-white">
                  {member.initial}
                </div>
                <h3 className="mt-6 text-xl font-black text-[#1f4d45]">{member.name}</h3>
                <p className="mt-2 text-[#5d5a52]">{member.role}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-[#1f4d45] py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-lg font-black tracking-[0.18em]">KODELUNAK</p>
            <p className="mt-2 text-sm text-[#cfe0dc]">Copyright 2026 Kodelunak. All rights reserved.</p>
          </div>
          <div className="flex gap-5 text-sm font-semibold text-[#cfe0dc]">
            <a href="https://instagram.com" target="_blank" rel="noreferrer">
              Instagram
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a href="https://github.com" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="max-w-3xl">
      <p className="text-sm font-black uppercase tracking-[0.22em] text-[#df5c36]">{eyebrow}</p>
      <h2 className="mt-4 text-4xl font-black leading-tight text-[#1f4d45] sm:text-5xl">{title}</h2>
    </div>
  );
}

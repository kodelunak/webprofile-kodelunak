import type { AppLocale } from "@/i18n/routing";

const copy = {
  id: {
    title: "Halaman tidak ditemukan",
    description: "Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.",
    home: "Kembali ke beranda",
  },
  en: {
    title: "Page not found",
    description: "The page you are looking for is unavailable or has moved.",
    home: "Return to home",
  },
} satisfies Record<AppLocale, { title: string; description: string; home: string }>;

export function publicNotFoundResponse(locale: AppLocale) {
  const text = copy[locale];
  const html = `<!doctype html>
<html lang="${locale}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <link rel="icon" href="/brand/icon.png">
    <title>404 - ${text.title}</title>
    <style>
      :root { color-scheme: light; --bg: #fff; --fg: #10151e; --muted: #526071; --accent: #1b4fb8; --accent-fg: #fff; }
      @media (prefers-color-scheme: dark) { :root { color-scheme: dark; --bg: #10151e; --fg: #e8edf3; --muted: #9aa7b8; --accent: #4ade9b; --accent-fg: #10151e; } }
      * { box-sizing: border-box; }
      body { margin: 0; background: var(--bg); color: var(--fg); font-family: Figtree, ui-sans-serif, system-ui, sans-serif; }
      main { max-width: 70rem; margin: 0 auto; padding: 6rem 1.25rem; text-align: center; }
      p { max-width: 70ch; margin: 1rem auto; color: var(--muted); line-height: 1.7; }
      a { color: var(--fg); text-underline-offset: .2em; }
      a:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
      .home { display: inline-flex; margin-top: 1.5rem; border-radius: 9999px; background: var(--accent); padding: .8rem 1.25rem; color: var(--accent-fg); font-weight: 600; text-decoration: none; }
      nav { display: flex; justify-content: center; gap: 1rem; margin-top: 2rem; font-size: .875rem; }
    </style>
  </head>
  <body>
    <main>
      <p>404</p>
      <h1>${text.title}</h1>
      <p>${text.description}</p>
      <a class="home" href="/${locale}">${text.home}</a>
      <nav aria-label="${locale === "id" ? "Pilih bahasa" : "Choose language"}">
        <a href="/id">ID</a>
        <a href="/en">EN</a>
      </nav>
    </main>
  </body>
</html>`;

  return new Response(html, {
    status: 404,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}

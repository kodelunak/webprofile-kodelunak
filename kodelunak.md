# KodeLunak: Spesifikasi Project

Website profil **KodeLunak**, usaha freelance (dua orang) untuk menawarkan jasa pembuatan software, menampilkan portofolio, dan mendatangkan calon klien lewat artikel SEO. Dikelola lewat panel admin.

Nama usaha: **KodeLunak** (tulis persis begitu). Di UI, ambil dari `CompanyProfile.name` (seed: `KodeLunak`).

## 1. Instruksi untuk AI

- Baca seluruh dokumen sebelum menulis kode. Kerjakan **satu fase per satu waktu** (bagian 11), lalu berhenti untuk direview.
- Jangan menambah fitur atau library di luar dokumen ini tanpa bertanya.
- TypeScript strict, tanpa `any`. Nama kode berbahasa Inggris.
- Ikuti dokumentasi sesuai versi library yang **terpasang** (Next.js, Prisma, Auth.js berbeda antarversi).
- Jangan mengarang klien, testimoni, angka pencapaian, atau project. Data seed harus jelas berupa contoh dan berstatus draft.
- Jangan mengubah atau menghentikan container dan database project lain.

## 2. Tech stack

Next.js (App Router) · TypeScript · Tailwind CSS · MariaDB (provider Prisma `mysql`) · Prisma · Auth.js (Credentials) · next-intl · next-themes · Zod · bcrypt · Docker Compose · Nginx (produksi)

## 3. Halaman publik

Semua memakai prefix `/id` (default) atau `/en`.

**Header:** logo dan nama, Layanan, Portofolio, Artikel, Kontak, ID/EN, tema, tombol "Konsultasi".

**Halaman utama** (tanpa section artikel):
1. Hero: masalah klien yang diselesaikan, tombol "Konsultasi via WhatsApp" dan "Lihat portofolio".
2. Layanan.
3. Portofolio unggulan.
4. Proses kerja (teks statis): Diskusi, Penawaran, Desain, Pengerjaan, Serah terima.
5. Tim.
6. Testimoni (sembunyikan section jika kosong).
7. FAQ.
8. Kontak: WhatsApp, email, media sosial.

**Halaman lain:**
- `/projects` dan `/projects/{slug}`: klien, masalah, solusi, hasil, teknologi, galeri.
- `/articles` (pagination 9) dan `/articles/{slug}`: isi artikel, penulis, tanggal, ajakan konsultasi.
- 404 dua bahasa.

Hanya konten `isPublished` yang tampil. Draft menghasilkan 404. Tidak ada form kontak.

## 4. Panel admin (`/admin`)

UI berbahasa Indonesia, tanpa prefix locale. Login email dan password, tanpa registrasi. **Dua akun admin** dengan hak sama, dibuat lewat seed.

CRUD: Projects (dengan galeri), Technologies, Services, Team, Testimonials, FAQ, Articles. Ditambah edit Company Profile.

- Konten dua bahasa memakai tab/radio "Indonesia" dan "English".
- Artikel ditulis dalam Markdown, ada preview, draft, dan publish. Penulis otomatis dari akun yang login.
- Konfirmasi sebelum hapus, pesan sukses/error.

## 5. SEO

- Judul dan meta description unik per halaman, Open Graph, canonical.
- `hreflang` hanya untuk bahasa yang kontennya tersedia.
- Artikel English **opsional**. Tanpa `slugEn`, `titleEn`, dan `contentEn` lengkap: tidak tampil di `/en`, `/en/articles/...` 404, tidak masuk sitemap, pengalih bahasa menuju `/en/articles`.
- `sitemap.xml` dibuat saat request (hanya konten published). `robots.txt` melarang `/admin`.
- Structured data: `Organization` dan `Article`.
- URL dasar dari `SITE_URL`.
- Halaman publik diambil saat request, sehingga perubahan admin langsung tampil dan build tidak butuh database.

## 6. Keamanan

- Cek sesi di **setiap** Server Action dan Route Handler yang mengubah data.
- Validasi Zod di server. Password di-hash bcrypt. Batasi percobaan login.
- Markdown dirender tanpa HTML mentah. Link hanya `http`, `https`, atau `mailto`.
- Upload JPG/PNG/WebP maks 2 MB, periksa isi file, nama acak, simpan di `UPLOAD_DIR`. Hapus file lama setelah database berhasil diperbarui.
- Nama cookie Auth.js dan next-intl harus khusus (awalan `kodelunak.`), karena cookie di `localhost` dipakai bersama lintas port.

## 7. Model data

Semua model punya `id`. Akhiran `Idn`/`En` = dua bahasa. Konten panjang `@db.Text`.

| Model | Field |
|---|---|
| `User` | name, email (unik), passwordHash, createdAt |
| `CompanyProfile` (satu baris) | name, headlineIdn/En, subheadlineIdn/En, email, whatsapp, instagramUrl?, linkedinUrl?, githubUrl?, updatedAt |
| `Service` | titleIdn/En, descriptionIdn/En, sortOrder, isPublished |
| `Project` | slug (unik), titleIdn/En, summaryIdn/En, clientName?, problemIdn/En, solutionIdn/En, resultIdn?/En?, thumbnailUrl?, demoUrl?, isFeatured, isPublished, sortOrder, createdAt, updatedAt |
| `ProjectImage` | projectId, imageUrl, captionIdn?/En?, sortOrder |
| `Technology` | name (unik), sortOrder |
| `ProjectTechnology` | projectId, technologyId (primary key gabungan) |
| `TeamMember` | name, roleIdn/En, bioIdn/En, photoUrl?, linkedinUrl?, githubUrl?, sortOrder |
| `Testimonial` | clientName, clientRole?, quoteIdn, quoteEn?, isPublished, sortOrder |
| `Faq` | questionIdn/En, answerIdn/En, sortOrder, isPublished |
| `Article` | slugIdn (unik), slugEn? (unik), titleIdn, titleEn?, excerptIdn, excerptEn?, contentIdn `@db.MediumText`, contentEn? `@db.MediumText`, coverUrl?, authorId, isPublished, publishedAt?, createdAt, updatedAt |

Relasi gambar dan teknologi project memakai cascade delete.

## 8. Desain

Minimalis, bersih, mudah dipakai. Warna diambil dari gradasi logo (biru ke hijau).

**Logo:** `brand/logo.png` (transparan) dan `brand/icon.png` (favicon). Salin ke `public/brand/`. Jangan diubah warna atau bentuknya.

| Token | Light | Dark |
|---|---|---|
| `background` | `#FFFFFF` | `#10151E` |
| `foreground` | `#10151E` | `#E8EDF3` |
| `muted` | `#526071` | `#9AA7B8` |
| `accent` (link, tombol) | `#1B4FB8` | `#4ADE9B` |
| `accent-foreground` | `#FFFFFF` | `#10151E` |

- Gradasi `linear-gradient(45deg, #1034B8, #1A96A2, #4DF046)` hanya untuk garis aksen kecil di hero. Jangan dipakai di belakang teks.
- Font Figtree. Lebar maks 1120px, paragraf maks 70 karakter.
- Portofolio 2 kolom di desktop, 1 di mobile.
- Fokus keyboard terlihat, ada skip link, link dalam teks bergaris bawah, `alt` pada gambar.
- Tanpa popup, loading screen, atau animasi per section.

## 9. Development lokal

| Service | Port |
|---|---|
| Next.js (`next dev -p 3011`) | 3011 |
| MariaDB | 3311 → 3306 |

Domain lokal `kodelunak.test` diarahkan ke `127.0.0.1` dan dilayani Apache reverse proxy ke port 3011.

`docker-compose.yml`:

```yaml
name: kodelunak
services:
  db:
    image: mariadb:11.4
    environment:
      MARIADB_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MARIADB_DATABASE: kodelunak
    ports:
      - "127.0.0.1:3311:3306"
    volumes:
      - db_data:/var/lib/mysql

volumes:
  db_data:
```

`.env.example`:

```
DB_ROOT_PASSWORD=
DATABASE_URL=mysql://root:PASSWORD@localhost:3311/kodelunak
AUTH_SECRET=
AUTH_URL=http://kodelunak.test
SITE_URL=http://kodelunak.test
ADMIN1_NAME=
ADMIN1_EMAIL=
ADMIN1_PASSWORD=
ADMIN2_NAME=
ADMIN2_EMAIL=
ADMIN2_PASSWORD=
UPLOAD_DIR=./uploads
```

`ADMIN1_*` wajib, `ADMIN2_*` opsional (dua-duanya lengkap atau kosong). `.env` dan `uploads/` masuk `.gitignore`.

## 10. Struktur folder

```
src/
  app/[locale]/   app/admin/   app/api/uploads/
  components/     lib/         actions/     i18n/
messages/   prisma/   public/brand/
```

## 11. Fase pengerjaan

- [ ] **Fase 1:** setup, Docker MariaDB, Prisma, migrasi, seed.
- [ ] **Fase 2:** login admin dan proteksi.
- [ ] **Fase 3:** CRUD Technologies, Projects, upload.
- [ ] **Fase 4:** CRUD Services, Team, Testimonials, FAQ, Company Profile.
- [x] **Fase 5:** halaman publik, dua bahasa, tema.
- [x] **Fase 6:** CRUD dan halaman Articles, seluruh SEO.
- [ ] **Fase 7:** aksesibilitas, lalu deployment VPS (hanya jika diminta).

Tiap fase ditutup dengan `lint`, `typecheck`, dan `build`.

## 12. Kriteria selesai

- Perubahan admin langsung tampil di publik; draft tidak bisa diakses.
- Aksi ubah data tanpa login ditolak.
- Artikel tanpa versi English tidak muncul di `/en` dan sitemap.
- Tampilan benar dalam dua bahasa, dua tema, mobile dan desktop.
- `lint`, `typecheck`, `build` lolos.

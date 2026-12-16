# KodeLunak

Website profil KodeLunak. Aplikasi menggunakan Next.js, TypeScript, Prisma, dan MariaDB.

## Development lokal

Persyaratan: Node.js 26, npm, dan Docker Compose.

1. Salin `.env.example` menjadi `.env`, lalu isi `DB_ROOT_PASSWORD`, `DATABASE_URL`, serta `ADMIN1_NAME`, `ADMIN1_EMAIL`, dan `ADMIN1_PASSWORD`. `ADMIN2_*` boleh kosong seluruhnya atau harus diisi seluruhnya. Isi `AUTH_SECRET` sebelum menjalankan aplikasi.
2. Pastikan password pada `DATABASE_URL` sama dengan `DB_ROOT_PASSWORD` dan di-URL-encode bila mengandung karakter khusus.
3. Pasang dependency:

   ```sh
   npm install
   ```

4. Jalankan MariaDB:

   ```sh
   docker compose up -d db
   ```

5. Siapkan Prisma dan database:

   ```sh
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

6. Jalankan aplikasi:

   ```sh
   npm run dev
   ```

Aplikasi berjalan pada `http://kodelunak.test` melalui Apache reverse proxy ke port 3011; MariaDB hanya dipublikasikan di `127.0.0.1:3311`. Untuk menyiapkan domain di mesin lokal, tambahkan `127.0.0.1 kodelunak.test` ke `/etc/hosts`, salin `config/apache/kodelunak.test.conf` ke `/etc/apache2/sites-available/`, aktifkan dengan `a2ensite kodelunak.test`, lalu jalankan `apachectl configtest` dan reload Apache. Akses melalui domain ini memerlukan konfigurasi Apache dan hak administrator.

Seed membuat profil bernama `KodeLunak` dan akun admin yang belum ada. Seed dapat dijalankan ulang: data profil dan kredensial admin yang sudah tersimpan tidak ditimpa. Password admin disimpan dalam bentuk hash bcrypt.

Login admin tersedia di `/admin/login`. Buat `AUTH_SECRET` dengan `openssl rand -base64 33` lalu simpan hasilnya hanya di `.env`. Lima kegagalan login untuk kombinasi email dan IP yang sama dalam 15 menit memblokir kombinasi tersebut selama 15 menit. Header IP dari reverse proxy harus diatur oleh proxy tepercaya.

File logo sumber harus tersedia sebagai `brand/logo.png` dan `brand/icon.png`. Salin ke `public/brand/` tanpa mengubahnya.

## Admin konten

Panel admin mengelola `/admin/projects`, `/admin/technologies`, `/admin/services`, `/admin/team`, `/admin/testimonials`, `/admin/faqs`, dan `/admin/company-profile`. Konten bilingual memakai pilihan bahasa Indonesia/English; Company Profile hanya mewajibkan nama, sementara field lain dapat dikosongkan. Gambar JPG, PNG, dan WebP dibatasi maksimal 2 MB dan disimpan di direktori `UPLOAD_DIR` (default `./uploads`), bukan di `public/`. Pastikan direktori tersebut persisten dan ikut dicadangkan saat deployment.

## Pemeriksaan

```sh
npm run lint
npm run typecheck
npm run build
npm run test:auth
npm run test:uploads
```

`npm run test:auth` menguji rate limit terhadap database yang sedang berjalan.

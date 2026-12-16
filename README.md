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

## Deploy dengan Docker Compose

Compose produksi di `compose.production.yml` menjalankan aplikasi dan MariaDB, menerapkan migrasi, lalu menjalankan seed admin yang aman diulang sebelum aplikasi dimulai. Database tidak dipublikasikan ke host; data database dan upload disimpan dalam named volume terpisah dari lingkungan development.

1. Salin `.env.production.example` menjadi `.env.production`. Isi `DB_ROOT_PASSWORD`, `DB_APP_PASSWORD`, `AUTH_SECRET`, `AUTH_URL`, `SITE_URL`, dan `ADMIN1_*`. Gunakan origin HTTPS publik yang sama untuk `AUTH_URL` dan `SITE_URL`. Buat password database berupa hex agar aman dipakai di `DATABASE_URL`, misalnya dengan `openssl rand -hex 32`; gunakan hasil berbeda untuk root dan user aplikasi. Buat `AUTH_SECRET` dengan `openssl rand -base64 33`. Seed tidak menimpa akun/profil yang sudah ada.
2. Batasi akses ke file environment dan jalankan build/deploy:

   ```sh
   chmod 600 .env.production
   docker compose --env-file .env.production -f compose.production.yml up -d --build
   ```

   Untuk memeriksa status dan log, gunakan `docker compose --env-file .env.production -f compose.production.yml ps` dan `docker compose --env-file .env.production -f compose.production.yml logs -f app`.

Aplikasi berjalan pada `127.0.0.1:${APP_PORT}` (default `3000`); arahkan reverse proxy host seperti Apache atau Nginx ke port tersebut dan atur TLS di proxy. Atur `APP_PORT` bila port default sudah digunakan. Jangan publikasikan port MariaDB. Volume `kodelunak-production_db_data` dan `kodelunak-production_uploads_data` berisi data persisten; backup keduanya sebelum pemindahan atau pemulihan.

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

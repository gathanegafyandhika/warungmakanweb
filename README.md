# warungmakanbuuul

Aplikasi digitalisasi warung makan untuk pelanggan, penjual, dan admin. Website publik menampilkan menu, lokasi, kontak, serta ketersediaan stok; dashboard penjual dan panel admin membantu pengelolaan operasional harian.

<p align="center">
  <img src="./docs/screenshots/public-home.png" alt="Halaman publik warungmakanbuuul" width="820" />
</p>

<p align="center">
  <strong>Menu, lokasi, kontak, dan status ketersediaan warung dalam satu website.</strong>
</p>

<p align="center">
  <a href="https://github.com/gathanegafyandhika/warungmakanweb"><img src="https://img.shields.io/badge/status-active-232c73" alt="Status active" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-232c73" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178c6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3ecf8e" alt="Supabase" />
  <img src="https://img.shields.io/badge/license-MIT-f5b31a" alt="MIT license" />
</p>

## About

**warungmakanbuuul** adalah aplikasi operasional untuk membantu pemilik warung memperbarui informasi bisnis secara mandiri dan membantu admin memantau seluruh warung dari satu panel.

Project ini direkode dari prototype `index.html` menjadi aplikasi produksi berbasis Next.js App Router. Data toko, kategori, menu, akun, dan stok dikelola melalui Supabase.

### Tujuan project

- Pelanggan dapat melihat menu, jam buka, lokasi, dan kontak terbaru.
- Penjual dapat mengelola profil toko, menu, kategori, lokasi, dan stok harian.
- Admin dapat mengelola akun penjual, memantau warung, dan melihat kondisi stok lintas warung.
- Menu otomatis berubah menjadi **Habis hari ini** ketika stoknya mencapai nol.
- Aplikasi siap dijalankan di Vercel dengan arsitektur serverless.

### Di luar scope fase ini

- Pembayaran online.
- Keranjang atau pemesanan online.
- Aplikasi mobile native.

## Screenshot aplikasi

### Halaman publik

Halaman pelanggan menampilkan hero warung, jam buka, menu, lokasi peta, kontak WhatsApp, dan Instagram.

<p align="center">
  <img src="./docs/screenshots/public-home.png" alt="Screenshot halaman publik" width="820" />
</p>

### Login admin dan penjual

Autentikasi menggunakan Supabase Auth. Pengguna diarahkan berdasarkan role:

- `admin` → `/admin`
- `seller` → `/dashboard`

<p align="center">
  <img src="./docs/screenshots/login.png" alt="Screenshot halaman login" width="820" />
</p>

### Dashboard admin

Admin dapat melihat statistik akun, warung, menu, status buka, daftar warung, dan akses laporan stok.

<p align="center">
  <img src="./docs/screenshots/admin-dashboard.png" alt="Screenshot dashboard admin" width="820" />
</p>

> Screenshot diambil dari aplikasi lokal setelah login sebagai admin. Isi data mengikuti kondisi database saat screenshot dibuat.

## Fitur

### Halaman publik

- Hero warung dengan status buka/tutup.
- Jam operasional, alamat, dan nomor WhatsApp.
- Daftar menu dengan foto, harga, kategori, dan deskripsi.
- Filter kategori dan pencarian menu.
- Status otomatis **Habis hari ini** berdasarkan stok.
- Peta OpenStreetMap menggunakan Leaflet.
- Link Google Maps, WhatsApp, dan Instagram.
- Tampilan responsif untuk desktop dan mobile.

### Dashboard penjual

Route:

```text
/dashboard
/dashboard/profil
/dashboard/lokasi
/dashboard/menu
/dashboard/menu/baru
/dashboard/kategori
/dashboard/stok
```

Penjual dapat:

- membuat dan memperbarui profil warung;
- mengatur nama, tagline, jam buka, kontak, dan lokasi;
- membuat, mengedit, menghapus, serta mengurutkan menu;
- mengelola kategori;
- mengunggah foto menu langsung ke Supabase Storage melalui signed upload URL, sehingga kompatibel dengan filesystem ephemeral Vercel;
- mengatur ketersediaan manual untuk menu tanpa pelacakan stok;
- mengelola stok harian per menu.

### Manajemen stok

- Stok saat ini.
- Target stok harian.
- Batas minimum stok.
- Satuan stok seperti `porsi` atau `gelas`.
- Tombol cepat tambah dan kurangi stok.
- Koreksi stok dengan catatan.
- Status `Aman`, `Menipis`, `Habis`, dan `Tidak dilacak`.
- Stok tidak dapat menjadi negatif.
- Perubahan dicatat secara immutable di `stock_logs`.
- Fungsi SQL menggunakan row locking untuk perubahan atomik.
- Reset harian melalui Vercel Cron pukul 05.30 WIB.

### Panel admin

Route:

```text
/admin
/admin/penjual
/admin/warung
/admin/warung/[id]
/admin/stok
```

Admin dapat:

- melihat ringkasan seluruh sistem;
- membuat akun penjual;
- mengaktifkan atau menonaktifkan akun;
- melihat dan memperbaiki data warung;
- menghapus warung;
- memantau stok lintas warung.

### Cron reset stok

Endpoint:

```text
/api/cron/daily-stock-reset
```

Jadwal Vercel:

```text
30 22 * * *
```

Jadwal tersebut setara dengan pukul 05.30 WIB pada hari berikutnya.

## Teknologi

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS v4
- Supabase Postgres
- Supabase Auth
- Supabase Storage
- Row Level Security
- Next.js Server Actions
- Vercel Cron
- Leaflet dan OpenStreetMap
- Zod
- React Hook Form
- Lucide React
- Sonner

## Struktur project

```text
warungmakanweb/
├── apps/
│   └── warung/
│       ├── app/
│       │   ├── actions/
│       │   ├── admin/
│       │   ├── api/cron/
│       │   ├── dashboard/
│       │   ├── login/
│       │   └── page.tsx
│       ├── components/
│       ├── lib/
│       ├── supabase/
│       │   ├── schema.sql
│       │   ├── admin.sql
│       │   ├── stock.sql
│       │   └── seed.sql
│       ├── proxy.ts
│       └── README.md
├── docs/
│   └── screenshots/
├── .env.example
├── package.json
└── README.md
```

## Menjalankan secara lokal

### Persyaratan

- Node.js `20.19+`.
- pnpm `9+`, disarankan pnpm `10`.
- Project Supabase.

### Instalasi

```bash
corepack pnpm install
```

Buat file environment:

```powershell
Copy-Item apps/warung/.env.example apps/warung/.env.local
```

Isi `apps/warung/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
CRON_SECRET=your-cron-secret
NEXT_PUBLIC_SITE_URL=http://localhost:3001
```

Jalankan SQL di Supabase secara berurutan:

```text
apps/warung/supabase/schema.sql
apps/warung/supabase/admin.sql
apps/warung/supabase/stock.sql
apps/warung/supabase/seed.sql  # opsional
```

Jalankan aplikasi:

```bash
corepack pnpm --filter warung dev
```

Buka:

```text
http://localhost:3001
```

## Membuat admin pertama

Buat user melalui **Supabase Authentication → Users**, lalu jalankan SQL berikut:

```sql
update public.profiles
set role = 'admin',
    is_active = true
where email = 'admin@local.id';
```

Login melalui:

```text
http://localhost:3001/login?redirect=/admin
```

> Jangan gunakan password contoh di production. Gunakan password kuat dan rotate service-role key jika pernah dibagikan.

## Verifikasi

```bash
corepack pnpm --filter warung typecheck
corepack pnpm --filter warung build
```

## Deploy ke Vercel

Project menggunakan Vercel Services dari konfigurasi root `vercel.json`.
Website Warung menjadi halaman utama pada `/`, sedangkan API tetap tersedia di `/api/*`.
Dashboard admin Web terpisah tidak ditampilkan pada root production; login penjual tersedia di `/login`.

1. Import repository ke Vercel.
2. Gunakan **Root Directory** repository, bukan `apps/warung`.
3. Tambahkan environment variables berikut untuk Production dan Preview:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `CRON_SECRET`
   - `NEXT_PUBLIC_SITE_URL=https://warungmakanbuuul.vercel.app`
4. Deploy project.
5. Tambahkan URL Vercel ke Supabase Auth URL Configuration.
6. Pastikan `stock.sql` sudah dijalankan agar halaman stok aktif.

URL production:

```text
https://warungmakanbuuul.vercel.app
```

Panduan instalasi lebih detail tersedia di [`apps/warung/README.md`](./apps/warung/README.md).

## Keamanan

- Jangan commit `.env.local`.
- `SUPABASE_SERVICE_ROLE_KEY` hanya boleh digunakan di server.
- Jangan memakai prefix `NEXT_PUBLIC_` untuk service-role key.
- RLS membatasi data berdasarkan owner dan role admin.
- Endpoint Cron dilindungi `CRON_SECRET`.
- Password tidak pernah disimpan di source code.
- Gunakan Supabase Auth untuk login.
- Rotate semua secret apabila pernah dibagikan.

## Repository information

- Nama aplikasi: `warungmakanbuuul`
- Repository: [github.com/gathanegafyandhika/warungmakanweb](https://github.com/gathanegafyandhika/warungmakanweb)
- Deployment: [warungmakanbuuul.vercel.app](https://warungmakanbuuul.vercel.app)
- Aplikasi publik Warung: `apps/warung` (root production `/`)
- Login penjual: `/login`
- API: `apps/api`
- Port lokal Warung: `3001`
- License: MIT

## License

MIT

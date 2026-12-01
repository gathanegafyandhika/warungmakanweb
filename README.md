# Warung Makan Web

Aplikasi web untuk mengelola warung makan secara terpusat: halaman publik pelanggan, dashboard penjual, panel admin, dan manajemen stok harian.

![Status build](https://img.shields.io/badge/build-passing-1c4b3a)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3ecf8e)
![License](https://img.shields.io/badge/license-MIT-blue)

> Aplikasi utama berada di [`apps/warung`](./apps/warung). Panduan instalasi lengkap tersedia di [`apps/warung/README.md`](./apps/warung/README.md).

## Fitur utama

### 1. Halaman publik pelanggan

Pelanggan dapat melihat informasi terbaru warung tanpa login:

- nama dan tagline warung;
- status buka/tutup;
- jam operasional;
- daftar menu;
- filter kategori;
- pencarian menu;
- status menu tersedia atau habis;
- alamat dan peta OpenStreetMap;
- tombol Google Maps;
- WhatsApp dan Instagram.

![Halaman publik](./docs/screenshots/public-home.png)

### 2. Login berbasis Supabase Auth

Satu halaman login digunakan oleh admin dan penjual. Setelah login, pengguna diarahkan berdasarkan role:

- `admin` → `/admin`
- `seller` → `/dashboard`

![Halaman login](./docs/screenshots/login.png)

Password tidak disimpan di source code. Autentikasi menggunakan Supabase Email/Password.

### 3. Dashboard penjual

Penjual hanya dapat mengelola warung miliknya sendiri:

- ringkasan menu dan kategori;
- profil warung;
- alamat dan koordinat lokasi;
- status buka/tutup;
- CRUD menu;
- upload foto menu;
- CRUD kategori;
- pengaturan ketersediaan menu;
- stok harian dan riwayat perubahan stok.

Route utama:

```text
/dashboard
/dashboard/profil
/dashboard/lokasi
/dashboard/menu
/dashboard/kategori
/dashboard/stok
```

### 4. Manajemen stok

Stok dikelola per menu dan tersimpan di Supabase:

- stok saat ini;
- target stok harian;
- batas minimum stok;
- satuan stok, misalnya `porsi` atau `gelas`;
- tambah stok;
- kurangi stok;
- koreksi stok;
- catatan perubahan;
- status Aman, Menipis, atau Habis;
- stok tidak boleh negatif;
- setiap perubahan tercatat di `stock_logs`;
- fungsi SQL atomik mencegah konflik saat ada perubahan bersamaan;
- stok 0 otomatis ditampilkan sebagai “Habis hari ini”.

### 5. Panel admin

Admin dapat memantau seluruh sistem:

- statistik akun, warung, dan menu;
- membuat akun penjual;
- mengaktifkan atau menonaktifkan akun penjual;
- melihat semua warung;
- mengedit data warung;
- menghapus warung;
- melihat laporan stok lintas warung.

Route admin:

```text
/admin
/admin/penjual
/admin/warung
/admin/warung/[id]
/admin/stok
```

### 6. Reset stok harian

Reset stok dijalankan melalui Vercel Cron pada pukul 05.30 WIB atau 22.30 UTC.

Endpoint:

```text
/api/cron/daily-stock-reset
```

Reset hanya diterapkan pada menu yang mengaktifkan pelacakan stok dan tercatat sebagai `reset_harian`.

## Teknologi

- Next.js 16 App Router
- TypeScript
- Tailwind CSS v4
- Supabase Postgres
- Supabase Auth
- Supabase Storage
- Supabase Row Level Security
- Next.js Server Actions
- Vercel Cron
- Leaflet + OpenStreetMap
- Zod
- React Hook Form
- Lucide React
- Sonner toast

## Struktur repository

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
├── .gitignore
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

## Instalasi cepat

Persyaratan:

- Node.js `20.19+`
- pnpm `9+`, disarankan pnpm `10`
- project Supabase

Install dependency:

```bash
corepack pnpm install
```

Buat environment lokal:

```bash
cp apps/warung/.env.example apps/warung/.env.local
```

Windows PowerShell:

```powershell
Copy-Item apps/warung/.env.example apps/warung/.env.local
```

Isi environment:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
CRON_SECRET=your-cron-secret
NEXT_PUBLIC_SITE_URL=http://localhost:3001
```

Jalankan SQL Supabase dengan urutan:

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

Buat user melalui Supabase Authentication, lalu jalankan:

```sql
update public.profiles
set role = 'admin',
    is_active = true
where email = 'email-admin@example.com';
```

Login melalui:

```text
http://localhost:3001/login?redirect=/admin
```

## Validasi lokal

```bash
corepack pnpm --filter warung typecheck
corepack pnpm --filter warung build
```

## Deploy ke Vercel

1. Import repository ini ke Vercel.
2. Set **Root Directory** ke `apps/warung`.
3. Tambahkan environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `CRON_SECRET`
   - `NEXT_PUBLIC_SITE_URL`
4. Jalankan deploy.
5. Tambahkan URL Vercel ke Supabase Authentication URL Configuration.

Detail deploy dan troubleshooting tersedia di [`apps/warung/README.md`](./apps/warung/README.md).

## Keamanan

- `.env.local` tidak boleh di-commit.
- `SUPABASE_SERVICE_ROLE_KEY` hanya boleh digunakan di server.
- Jangan menambahkan service-role key dengan prefix `NEXT_PUBLIC_`.
- RLS menjadi lapisan utama pembatasan data.
- Role admin dan status akun diperiksa di server layout dan Server Actions.
- Jika service-role key pernah dibagikan, segera lakukan rotate dari Supabase Dashboard.

## Screenshot

Screenshot berada di [`docs/screenshots`](./docs/screenshots):

| Fitur | File |
|---|---|
| Halaman publik | [`public-home.png`](./docs/screenshots/public-home.png) |
| Login | [`login.png`](./docs/screenshots/login.png) |

Screenshot halaman admin dan dashboard membutuhkan sesi login Supabase, sehingga dapat ditambahkan setelah akun admin tersedia di browser.

## Git workflow

```bash
git checkout -b feat/nama-fitur
corepack pnpm --filter warung typecheck
corepack pnpm --filter warung build
git add .
git commit -m "feat: deskripsi perubahan"
git push -u origin feat/nama-fitur
```

Repository:

```text
https://github.com/gathanegafyandhika/warungmakanweb
```

## Lisensi

MIT

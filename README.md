# warungmakanbusul

Aplikasi digitalisasi warung makan untuk pelanggan, penjual, dan admin. Website publik menampilkan menu, lokasi, kontak, serta ketersediaan stok; dashboard penjual dan panel admin membantu pengelolaan operasional harian.

<p align="center">
  <img src="./docs/screenshots/public-home.png" alt="Halaman publik warungmakanbusul" width="820" />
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

**warungmakanbusul** adalah aplikasi operasional untuk membantu pemilik warung memperbarui informasi bisnis secara mandiri dan membantu admin memantau seluruh warung dari satu panel.

Project ini direkode dari prototype `index.html` menjadi aplikasi produksi berbasis Next.js App Router. Data toko, kategori, menu, akun, dan stok dikelola melalui Supabase.

### Tujuan project

- Pelanggan dapat melihat menu, jam buka, lokasi, foto, dan kontak terbaru.
- Penjual dapat mengatur seluruh komponen warung secara mandiri dari dashboard.
- Admin dapat mengelola warung lintas sistem dan memantau perubahan dari system logs.
- Akses dibedakan berdasarkan role `admin` dan `seller`, bukan pengaturan akun publik.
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

Admin dapat melihat statistik warung, menu, status buka, jumlah system logs, daftar warung, dan akses pengelolaan lintas warung.

<p align="center">
  <img src="./docs/screenshots/admin-dashboard.png" alt="Screenshot dashboard admin" width="820" />
</p>

> Screenshot diambil dari aplikasi lokal setelah login sebagai admin. Isi data mengikuti kondisi database saat screenshot dibuat.

## Fitur

### Halaman publik

- Hero warung dengan branding **Bu'Sul** dan status buka/tutup.
- Jadwal operasional dalam format Indonesia yang konsisten.
- Alamat, nomor WhatsApp, Instagram, dan tautan Google Maps.
- Daftar menu dinamis dari Supabase.
- Foto menu, harga, kategori, deskripsi, dan status ketersediaan.
- Filter kategori, menu favorit, dan pencarian menu.
- Status otomatis **Habis hari ini** berdasarkan stok.
- Peta OpenStreetMap menggunakan Leaflet dengan marker lokasi warung.
- Tautan GoFood serta ringkasan rating Google Maps dan jumlah ulasan.
- Tampilan responsif untuk desktop dan mobile.
- Data publik tetap bersumber dari database production, bukan data demo saat Supabase aktif.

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

Penjual dapat mengatur seluruh komponen pendukung warung:

- membuat dan memperbarui profil warung;
- mengubah nama warung, tagline, alamat, jam operasional, status buka/tutup, dan kontak;
- menentukan lokasi dengan klik peta, geser marker, input latitude/longitude, atau lokasi perangkat;
- membuka tautan Google Maps untuk memeriksa titik lokasi;
- membuat, mengedit, menghapus, dan mengurutkan menu;
- mengelola nama dan urutan kategori;
- mengatur harga, deskripsi, ketersediaan, stok, satuan, dan batas minimum menu;
- mengunggah, mengganti, menghapus, atau menempel URL foto menu;
- mengunggah foto langsung ke Supabase Storage melalui signed upload URL;
- mengatur ketersediaan manual untuk menu tanpa pelacakan stok;
- mengelola stok harian per menu dan melihat riwayat perubahan stok.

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

### Panel admin dan role

Route utama:

```text
/admin
/admin/warung
/admin/warung/[id]
/admin/system-logs
```

Route internal yang tetap tersedia untuk administrasi akun:

```text
/admin/penjual
/admin/stok
```

Role yang digunakan:

- `seller`: pemilik warung yang dapat mengatur profil, lokasi, kategori, menu, foto, status, dan stok warungnya sendiri;
- `admin`: pengelola sistem yang dapat melihat serta memperbarui seluruh warung dan meninjau system logs.

Admin dapat:

- melihat ringkasan jumlah warung, menu, warung buka, dan total perubahan;
- mengatur informasi warung, lokasi peta, kategori, menu, harga, stok, foto, dan status ketersediaan;
- melihat daftar warung dan pemiliknya;
- memantau stok lintas warung;
- melihat system logs di `/admin/system-logs`;
- meninjau waktu perubahan, aktor, role, data sebelum, dan data sesudah.

System logs mencatat perubahan pada tabel warung, kategori, menu, profil role, dan aktivitas stok. Akses halaman admin dan data log dibatasi dengan Supabase Auth, role check, dan Row Level Security.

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

## Daftar route lengkap

### Publik dan autentikasi

| Fitur | Route |
|---|---|
| Halaman publik | `/` |
| Login admin/penjual | `/login` |

### Dashboard penjual

| Fitur | Route |
|---|---|
| Ringkasan operasional | `/dashboard` |
| Profil dan informasi warung | `/dashboard/profil` |
| Lokasi dan peta warung | `/dashboard/lokasi` |
| Daftar menu | `/dashboard/menu` |
| Tambah menu | `/dashboard/menu/baru` |
| Edit menu dan foto | `/dashboard/menu/[id]` |
| Kategori | `/dashboard/kategori` |
| Stok dan riwayat stok | `/dashboard/stok` |

### Panel admin

| Fitur | Route |
|---|---|
| Ringkasan sistem | `/admin` |
| Kelola warung | `/admin/warung` |
| Edit seluruh komponen warung | `/admin/warung/[id]` |
| System logs | `/admin/system-logs` |
| Administrasi penjual | `/admin/penjual` |
| Laporan stok lintas warung | `/admin/stok` |

### Endpoint sistem

| Fitur | Endpoint |
|---|---|
| Reset stok harian | `/api/cron/daily-stock-reset` |

## Alur penggunaan

1. Admin membuat atau menyiapkan akun melalui Supabase Auth.
2. Role akun diatur sebagai `admin` atau `seller` pada tabel `profiles`.
3. Penjual login ke `/login` dan melengkapi profil warung.
4. Penjual mengatur lokasi, kategori, menu, foto, harga, status, serta stok.
5. Pelanggan melihat perubahan secara langsung di halaman `/`.
6. Admin meninjau semua perubahan dari `/admin/system-logs`.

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
apps/warung/supabase/schema.sql   # tabel warung, menu, kategori, RLS, dan storage
apps/warung/supabase/admin.sql    # profiles, role admin/seller, RLS, dan audit_logs
apps/warung/supabase/stock.sql    # stok, stock_logs, RPC, dan reset harian
apps/warung/supabase/seed.sql     # opsional: data awal warung dan menu
```

`admin.sql` wajib dijalankan ulang setelah pembaruan fitur audit agar tabel `audit_logs`, policy admin, serta trigger pencatatan perubahan tersedia di production.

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

Checklist fitur:

- [ ] Halaman publik menampilkan data warung dari Supabase.
- [ ] Penjual dapat memperbarui nama, jam operasional, kontak, dan status buka.
- [ ] Penjual dapat mengubah lokasi marker dan membuka Google Maps.
- [ ] Penjual dapat membuat kategori dan menu.
- [ ] Upload, penggantian, dan penghapusan foto menu berfungsi.
- [ ] Perubahan stok tercatat di `stock_logs`.
- [ ] Admin dapat membuka `/admin` dan `/admin/warung/[id]`.
- [ ] Admin dapat mengatur lokasi, kategori, menu, foto, dan stok warung.
- [ ] Admin dapat membuka `/admin/system-logs`.
- [ ] Tabel `audit_logs` sudah tersedia di Supabase.
- [ ] Role seller tidak dapat membuka halaman admin.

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
   - `NEXT_PUBLIC_SITE_URL=https://warungmakanbusul.vercel.app`
4. Deploy project.
5. Tambahkan URL Vercel ke Supabase Auth URL Configuration.
6. Pastikan `stock.sql` sudah dijalankan agar halaman stok aktif.

URL production:

```text
https://warungmakanbusul.vercel.app
```

Panduan instalasi lebih detail tersedia di [`apps/warung/README.md`](./apps/warung/README.md).

## Keamanan

- Jangan commit `.env.local`.
- `SUPABASE_SERVICE_ROLE_KEY` hanya boleh digunakan di server.
- Jangan memakai prefix `NEXT_PUBLIC_` untuk service-role key.
- RLS membatasi data berdasarkan owner dan role admin.
- System logs hanya dapat dibaca oleh admin.
- Setiap perubahan penting dicatat dengan aktor, role, waktu, data sebelum, dan data sesudah.
- Endpoint Cron dilindungi `CRON_SECRET`.
- Password tidak pernah disimpan di source code.
- Gunakan Supabase Auth untuk login.
- Rotate semua secret apabila pernah dibagikan.

## Repository information

- Nama aplikasi: `warungmakanbusul`
- Repository: [github.com/gathanegafyandhika/warungmakanweb](https://github.com/gathanegafyandhika/warungmakanweb)
- Deployment: [warungmakanbusul.vercel.app](https://warungmakanbusul.vercel.app)
- Aplikasi publik Warung: `apps/warung` (root production `/`)
- Login admin dan penjual: `/login`
- Dashboard penjual: `/dashboard`
- Panel admin: `/admin`
- System logs: `/admin/system-logs`
- API: `apps/api`
- Port lokal Warung: `3001`
- License: MIT

## License

MIT

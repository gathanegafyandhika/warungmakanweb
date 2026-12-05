import Link from "next/link"
import { ArrowRight, CircleCheck, CircleSlash, Tags, Utensils } from "lucide-react"
import { DashboardHeader, StatCard } from "@/components/dashboard-card"
import { SetupStore } from "@/components/dashboard/setup-store"
import { StockManager } from "@/components/stock-manager"
import { getDashboardData } from "@/lib/data"
import { formatRupiah } from "@/lib/format"
import { isMenuAvailable, isStockLow } from "@/lib/types"
import { isSupabaseConfigured } from "@/lib/supabase/config"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  if (!isSupabaseConfigured) return <SetupStore />
  const { store, categories, menu } = await getDashboardData()
  if (!store) return <SetupStore />

  const available = menu.filter(isMenuAvailable).length
  const lowStock = menu.filter(isStockLow).length

  return <>
    <DashboardHeader eyebrow="Ringkasan" title={`Selamat datang, ${store.name}.`} description="Semua yang pelanggan lihat di halaman publik diatur dari sini." action={{ href: "/dashboard/menu/baru", label: "Tambah menu" }} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Total menu" value={menu.length} detail="Semua item di daftar menu" icon={Utensils} />
      <StatCard label="Tersedia" value={available} detail={`${menu.length - available} item ditandai habis`} icon={CircleCheck} />
      <StatCard label="Kategori" value={categories.length} detail="Pengelompokan menu" icon={Tags} />
      <StatCard label="Stok menipis" value={lowStock} detail="Perlu segera ditambah" icon={CircleSlash} />
    </div>

    <section className="seller-panel mt-5 p-5 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="seller-eyebrow">Atur persediaan</p><h2 className="mt-1 text-xl font-bold">Kelola jumlah stok</h2><p className="mt-1 text-sm text-[var(--muted)]">Tambah, kurangi, atau koreksi stok setiap menu langsung dari dashboard.</p></div>
        <Link href="/dashboard/stok" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--green)] hover:underline">Buka stok harian <ArrowRight className="size-4" /></Link>
      </div>
      <StockManager menu={menu} compact />
    </section>

    <div className="mt-5 grid gap-5 lg:grid-cols-[1.7fr_1fr]">
      <section className="seller-panel overflow-hidden p-2 sm:px-5">
        <div className="flex items-center justify-between px-2 py-3"><h2 className="text-xl font-bold">Menu terbaru</h2><Link href="/dashboard/menu" className="text-xs font-bold text-[var(--green)] hover:underline">Lihat semua</Link></div>
        {menu.length === 0 ? <div className="p-10 text-center text-sm text-[var(--muted)]">Belum ada menu. <Link href="/dashboard/menu/baru" className="font-bold text-[var(--green)]">Tambahkan menu pertama</Link>.</div> : <div className="seller-mobile-scroll"><table className="seller-table"><tbody>{menu.slice(0, 5).map((item) => <tr key={item.id}><td><b>{item.name}</b><small className="block text-xs text-[var(--muted)]">{categories.find((c) => c.id === item.category_id)?.name ?? "Tanpa kategori"}</small></td><td className="text-right font-bold text-[var(--green)]">{formatRupiah(item.price)}</td><td><span className={`inline-flex items-center gap-2 text-xs font-semibold before:size-2 before:rounded-full ${isMenuAvailable(item) ? "before:bg-[var(--green)]" : "before:bg-[var(--orange)]"}`}>{isMenuAvailable(item) ? "Tersedia" : "Habis"}</span></td></tr>)}</tbody></table></div>}
      </section>
      <section className="space-y-4">
        <div className="seller-navy-panel"><p className="seller-eyebrow">Status toko</p><p className="display mt-2 text-3xl">{store.is_open ? "Sedang buka" : "Sedang tutup"}</p><p className="mt-2 text-sm text-white/70">{store.opening_hours}</p><Link href="/dashboard/profil" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[var(--lime)]">Ubah status <ArrowRight className="size-4" /></Link></div>
        <div className="seller-panel p-5"><p className="seller-eyebrow">Lokasi</p><p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{store.address}</p><Link href="/dashboard/lokasi" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[var(--green)]">Atur titik peta <ArrowRight className="size-4" /></Link></div>
      </section>
    </div>
  </>
}

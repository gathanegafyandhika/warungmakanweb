import { DashboardHeader, StatCard } from "@/components/dashboard-card"
import { Boxes, CircleAlert, Store } from "lucide-react"
import { getAdminData } from "@/lib/admin-data"
import { AdminStockList } from "@/components/admin-stock-list"

export const dynamic = "force-dynamic"

export default async function AdminStockPage() {
  const data = await getAdminData()
  if (!data) return <p className="text-sm text-[var(--muted)]">Data admin belum tersedia.</p>
  const items = data.stockItems
  return <>
    <DashboardHeader eyebrow="Stok lintas warung" title="Laporan stok." description="Pantau menu yang menipis dan habis dari seluruh warung." action={{ href: "/admin", label: "Kembali ke ringkasan" }} />
    <div className="grid gap-4 sm:grid-cols-3"><StatCard label="Warung" value={data.stats.stores} detail="Terdaftar di sistem" icon={Store} /><StatCard label="Total menu" value={data.stats.menus} detail="Semua warung" icon={Boxes} /><StatCard label="Perhatian" value="—" detail="Menunggu data stok" icon={CircleAlert} /></div>
    <div className="mt-6"><AdminStockList items={items} /></div>
  </>
}

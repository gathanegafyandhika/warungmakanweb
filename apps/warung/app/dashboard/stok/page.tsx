import { DashboardHeader } from "@/components/dashboard-card"
import { StockManager } from "@/components/stock-manager"
import { SetupStore } from "@/components/dashboard/setup-store"
import { getDashboardData } from "@/lib/data"

export const dynamic = "force-dynamic"

export default async function StockPage() {
  const { store, menu } = await getDashboardData()
  if (!store) return <SetupStore />
  return <><DashboardHeader eyebrow="Stok harian" title="Pantau persediaan." description="Tambah, kurangi, dan koreksi stok menu. Setiap perubahan tercatat di riwayat." /><StockManager menu={menu} /></>
}

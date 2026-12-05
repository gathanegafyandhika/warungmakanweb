import { DashboardHeader } from "@/components/dashboard-card"
import { LocationPicker } from "@/components/location-picker"
import { SetupStore } from "@/components/dashboard/setup-store"
import { getDashboardData } from "@/lib/data"

export default async function LocationPage() {
  const { store } = await getDashboardData()
  if (!store) return <SetupStore />
  return <><DashboardHeader eyebrow="Lokasi toko" title="Tentukan titik warung di peta." description="Titik merah menunjukkan lokasi yang pelanggan lihat. Klik peta atau geser titik, lalu simpan perubahan." /><LocationPicker store={store} /></>
}

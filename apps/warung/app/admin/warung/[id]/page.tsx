import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { DashboardHeader } from "@/components/dashboard-card"
import { StoreForm } from "@/components/store-form"
import { AdminMenuManager } from "@/components/admin-menu-manager"
import { LocationPicker } from "@/components/location-picker"
import { AdminCategoryManager } from "@/components/admin-category-manager"
import { getAdminStore, getAdminStoreMenu } from "@/lib/admin-data"

export const dynamic = "force-dynamic"

export default async function AdminStoreEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const data = await getAdminStoreMenu(id)
  if (!data) return null

  return <>
    <Link href="/admin/warung" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--green)]"><ArrowLeft className="size-4" /> Kembali ke data warung</Link>
    <DashboardHeader eyebrow="Edit warung" title={data.store.name} description="Perbarui data warung dan kelola menu dari panel admin." />
    <div className="space-y-6">
      <section><h2 className="mb-3 text-xl font-bold">Informasi warung</h2><StoreForm store={data.store} adminMode /></section>
      <section><h2 className="mb-3 text-xl font-bold">Lokasi warung</h2><LocationPicker store={data.store} adminMode /></section>
      <section><h2 className="mb-3 text-xl font-bold">Kategori menu</h2><AdminCategoryManager storeId={id} categories={data.categories} /></section>
      <section><div className="mb-3"><p className="seller-eyebrow">Menu warung</p><h2 className="mt-1 text-2xl font-bold">Tambah atau ubah menu</h2><p className="mt-1 text-sm text-[var(--muted)]">Admin dapat mengubah nama, harga, ketersediaan, stok, dan foto menu.</p></div><AdminMenuManager storeId={id} menu={data.menu} categories={data.categories} /></section>
    </div>
  </>
}

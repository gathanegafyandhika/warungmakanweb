"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ImagePlus, Loader2, Pencil, Plus, Trash2, TriangleAlert } from "lucide-react"
import { deleteAdminMenu, saveAdminMenu } from "@/app/actions/admin"
import { MenuForm } from "@/components/menu-form"
import { formatRupiah } from "@/lib/format"
import { isMenuAvailable, type Category, type MenuItem } from "@/lib/types"

export function AdminMenuManager({ storeId, menu, categories }: { storeId: string; menu: MenuItem[]; categories: Category[] }) {
  const router = useRouter()
  const [editing, setEditing] = useState<MenuItem | null>(null)
  const [adding, setAdding] = useState(false)
  const [deleting, setDeleting] = useState<MenuItem | null>(null)
  const [pending, start] = useTransition()

  function toggle(item: MenuItem) {
    start(async () => {
      const result = await saveAdminMenu(storeId, { id: item.id, name: item.name, description: item.description ?? "", price: item.price, category_id: item.category_id, image_url: item.image_url, is_available: !item.is_available, track_stock: item.track_stock, stock: item.stock, daily_stock: item.daily_stock, minimum_stock: item.minimum_stock, stock_unit: item.stock_unit, sort_order: item.sort_order })
      result.ok ? (toast.success(result.message), router.refresh()) : toast.error(result.message)
    })
  }

  function remove() {
    if (!deleting) return
    start(async () => {
      const result = await deleteAdminMenu(storeId, deleting.id)
      if (result.ok) { toast.success(result.message); setDeleting(null); router.refresh() } else toast.error(result.message)
    })
  }

  if (adding || editing) return <div className="space-y-5">
    <button type="button" onClick={() => { setAdding(false); setEditing(null) }} className="text-sm font-bold text-[var(--green)] hover:underline">← Kembali ke daftar menu</button>
    <div className="seller-form-panel max-w-4xl"><MenuForm item={editing ?? undefined} categories={categories} storeId={storeId} onSave={async (values) => { const result = await saveAdminMenu(storeId, values); if (result.ok) { toast.success(result.message); setAdding(false); setEditing(null); router.refresh() } else toast.error(result.message); return result }} /></div>
  </div>

  return <>
    <div className="mb-4 flex justify-end"><button type="button" onClick={() => setAdding(true)} className="seller-btn seller-btn-gold"><Plus className="size-4" /> Tambah menu</button></div>
    <div className="seller-panel seller-mobile-scroll overflow-hidden"><table className="seller-table min-w-[780px]"><thead><tr><th>MENU</th><th>KATEGORI</th><th>HARGA</th><th>STATUS</th><th></th></tr></thead><tbody>{menu.map(item => <tr key={item.id}><td><div className="flex items-center gap-3"><div className="size-12 overflow-hidden rounded-xl bg-[var(--cream)]">{item.image_url && <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" />}</div><b>{item.name}</b></div></td><td>{categories.find(c => c.id === item.category_id)?.name ?? "Tanpa kategori"}</td><td className="font-bold text-[var(--green)]">{formatRupiah(item.price)}</td><td><button type="button" onClick={() => toggle(item)} disabled={pending} className="inline-flex items-center gap-2 text-xs font-semibold"><span className={`size-2 rounded-full ${isMenuAvailable(item) ? "bg-[var(--green)]" : "bg-[var(--orange)]"}`} />{isMenuAvailable(item) ? "Tersedia" : "Habis"}</button></td><td><div className="flex justify-end gap-1"><button type="button" onClick={() => setEditing(item)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-[var(--green)] hover:bg-[var(--cream)]"><ImagePlus className="size-3.5" /> Ubah</button><button type="button" onClick={() => setDeleting(item)} className="rounded-lg px-2 py-1 text-xs font-bold text-red-600 hover:bg-red-50"><Trash2 className="size-3.5" /></button></div></td></tr>)}</tbody></table>{menu.length === 0 && <div className="p-10 text-center text-sm text-[var(--muted)]">Belum ada menu.</div>}</div>
    {deleting && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--green-deep)]/45 p-4"><div className="w-full max-w-sm rounded-2xl bg-white p-6"><TriangleAlert className="size-6 text-red-600" /><h2 className="display mt-3 text-2xl">Hapus menu?</h2><p className="mt-2 text-sm text-[var(--muted)]">Menu “{deleting.name}” akan dihapus permanen.</p><div className="mt-5 flex gap-3"><button type="button" onClick={() => setDeleting(null)} className="flex-1 rounded-xl border border-[var(--line)] px-4 py-3 text-sm font-bold">Batal</button><button type="button" onClick={remove} disabled={pending} className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white">{pending ? <Loader2 className="mx-auto size-4 animate-spin" /> : "Hapus"}</button></div></div></div>}
  </>
}

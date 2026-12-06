"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ImagePlus, Loader2, Plus, Trash2, TriangleAlert } from "lucide-react"
import { deleteMenu, saveMenu } from "@/app/actions/menu"
import { formatRupiah } from "@/lib/format"
import { isMenuAvailable, isStockLow, type Category, type MenuItem } from "@/lib/types"

export function MenuList({ menu, categories }: { menu: MenuItem[]; categories: Category[] }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [deleting, setDeleting] = useState<MenuItem | null>(null)

  function toggle(item: MenuItem) {
    start(async () => {
      const result = await saveMenu({
        id: item.id,
        name: item.name,
        description: item.description ?? "",
        price: item.price,
        category_id: item.category_id,
        image_url: item.image_url,
        is_available: !item.is_available,
        track_stock: item.track_stock,
        stock: item.stock,
        daily_stock: item.daily_stock,
        minimum_stock: item.minimum_stock,
        stock_unit: item.stock_unit,
        sort_order: item.sort_order,
      })
      if (result.ok) {
        toast.success(
          item.is_available
            ? `${item.name} dinonaktifkan.`
            : item.track_stock && (item.stock ?? 0) === 0
              ? `${item.name} diaktifkan. Tambahkan stok agar tampil tersedia.`
              : `${item.name} tersedia lagi.`,
        )
        router.refresh()
      } else {
        toast.error(result.message)
      }
    })
  }

  function confirmDelete() {
    if (!deleting) return
    start(async () => {
      const result = await deleteMenu(deleting.id)
      if (result.ok) {
        toast.success(result.message)
        setDeleting(null)
        router.refresh()
      } else {
        toast.error(result.message)
      }
    })
  }

  if (menu.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white p-12 text-center">
        <p className="display text-2xl font-bold">Belum ada menu</p>
        <p className="mt-2 text-sm text-[var(--muted)]">Mulai dengan menambahkan satu menu andalan.</p>
        <Link href="/dashboard/menu/baru" className="seller-btn seller-btn-gold mt-6"><Plus className="size-4" /> Tambah menu</Link>
      </div>
    )
  }

  return (
    <>
      <div className="seller-panel seller-mobile-scroll overflow-hidden">
        <table className="seller-table min-w-[760px]"><thead><tr><th>MENU</th><th>KATEGORI</th><th>HARGA</th><th>STATUS</th><th></th></tr></thead><tbody>
          {menu.map((item) => (
            <tr key={item.id}>
              <td><div className="flex items-center gap-3"><div className="size-12 shrink-0 overflow-hidden rounded-xl bg-[var(--cream)]">{item.image_url ? <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" /> : null}</div><div><b>{item.name}</b>{item.track_stock && (item.stock ?? 0) === 0 ? <small className="block text-red-600">Stok habis</small> : isStockLow(item) && <small className="block text-amber-700">Stok menipis</small>}</div></div></td>
              <td>{categories.find((c) => c.id === item.category_id)?.name ?? "Tanpa kategori"}</td>
              <td className="font-bold text-[var(--green)]">{formatRupiah(item.price)}</td>
              <td><button onClick={() => toggle(item)} disabled={pending} className={`inline-flex items-center gap-2 bg-transparent text-xs font-semibold ${isMenuAvailable(item) ? "" : "text-[var(--orange)]"}`}><span className={`size-2 rounded-full ${isMenuAvailable(item) ? "bg-[var(--green)]" : "bg-[var(--orange)]"}`} />{isMenuAvailable(item) ? "Tersedia" : "Habis"}</button></td>
              <td className="text-right"><div className="flex justify-end gap-1"><Link href={`/dashboard/menu/${item.id}`} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-[var(--green)] hover:bg-[var(--cream)]"><ImagePlus className="size-3.5" /> Ubah foto/menu</Link><button onClick={() => setDeleting(item)} className="rounded-lg px-2 py-1 text-xs font-bold text-red-600 hover:bg-red-50">Hapus</button></div></td>
            </tr>
          ))}
        </tbody></table>
      </div>

      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--green-deep)]/45 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="delete-title" className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-600"><TriangleAlert className="size-5" /></div>
            <h2 id="delete-title" className="display mt-4 text-2xl font-bold">Hapus menu ini?</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">“{deleting.name}” akan hilang dari halaman publik. Tindakan ini tidak bisa dibatalkan.</p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setDeleting(null)} className="flex-1 rounded-xl border border-[var(--line)] px-4 py-3 text-sm font-bold transition hover:bg-[var(--cream)]">Batal</button>
              <button onClick={confirmDelete} disabled={pending} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-60">{pending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />} Hapus</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

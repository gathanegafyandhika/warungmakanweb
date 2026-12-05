"use client"

import { useState, useTransition } from "react"
import { Loader2, Minus, Plus, Save, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { changeStock } from "@/app/actions/stock"
import type { MenuItem } from "@/lib/types"

export function StockManager({ menu, compact = false }: { menu: MenuItem[]; compact?: boolean }) {
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [values, setValues] = useState<Record<string, number>>({})
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [, startTransition] = useTransition()

  function update(item: MenuItem, type: "masuk" | "keluar" | "koreksi", amount?: number) {
    const value = amount ?? values[item.id] ?? 1
    if (!Number.isInteger(value) || value < 1) {
      toast.error("Masukkan jumlah stok minimal 1.")
      return
    }
    setPendingId(item.id)
    startTransition(async () => {
      const result = await changeStock({ itemId: item.id, type, amount: value, note: notes[item.id] })
      result.ok ? toast.success(result.message) : toast.error(result.message)
      if (result.ok) setValues((current) => ({ ...current, [item.id]: 1 }))
      setPendingId(null)
    })
  }

  if (!menu.length) return <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white p-12 text-center text-sm text-[var(--muted)]">Belum ada menu. Tambahkan menu terlebih dahulu.</div>

  return <div className={compact ? "grid gap-3 sm:grid-cols-2 xl:grid-cols-3" : "space-y-4"}>
    {menu.map((item) => {
      const stock = item.stock ?? 0
      const low = item.track_stock && stock > 0 && stock <= (item.minimum_stock ?? 0)
      const disabled = pendingId === item.id
      return <article key={item.id} className={compact ? "rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4" : "rounded-2xl border border-[var(--line)] bg-white p-5"}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold">{item.name}</h2>{item.track_stock ? <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${stock === 0 ? "bg-red-100 text-red-700" : low ? "bg-amber-100 text-amber-700" : "bg-[var(--lime)]/40 text-[var(--green-deep)]"}`}>{stock === 0 ? "Habis" : low ? "Menipis" : "Aman"}</span> : <span className="rounded-full bg-[var(--cream)] px-2.5 py-1 text-xs font-bold text-[var(--muted)]">Tidak dilacak</span>}</div><p className="mt-1 text-xs text-[var(--muted)]">Target {item.daily_stock ?? 0} {item.stock_unit ?? "porsi"} / hari · Minimum {item.minimum_stock ?? 0}</p></div>
          <div className="flex items-center gap-3"><div className="text-right"><p className="display text-3xl font-bold text-[var(--green)]">{item.track_stock ? stock : "∞"}</p><p className="text-xs text-[var(--muted)]">{item.stock_unit ?? "porsi"}</p></div><button type="button" disabled={disabled || !item.track_stock || stock === 0} onClick={() => update(item, "keluar", 1)} className="flex size-10 items-center justify-center rounded-xl border border-[var(--line)] text-[var(--muted)] hover:bg-[var(--cream)] disabled:opacity-40"><Minus className="size-4" /></button><button type="button" disabled={disabled || !item.track_stock} onClick={() => update(item, "masuk", 1)} className="flex size-10 items-center justify-center rounded-xl bg-[var(--green)] text-white hover:bg-[var(--green-deep)] disabled:opacity-40"><Plus className="size-4" /></button></div>
        </div>
        {item.track_stock && <div className="mt-5 grid gap-3 border-t border-[var(--line)] pt-4 sm:grid-cols-[8rem_1fr_auto]"><label className="text-xs font-semibold">Jumlah<input type="number" min="1" value={values[item.id] ?? 1} onChange={(event) => setValues((current) => ({ ...current, [item.id]: Number(event.target.value) }))} className="mt-1.5 w-full rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-sm outline-none focus:border-[var(--green)]" /></label><label className="text-xs font-semibold">Catatan<input value={notes[item.id] ?? ""} onChange={(event) => setNotes((current) => ({ ...current, [item.id]: event.target.value }))} placeholder="Contoh: terjual saat makan siang" className="mt-1.5 w-full rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-sm outline-none focus:border-[var(--green)]" /></label><button type="button" disabled={disabled} onClick={() => update(item, "koreksi")} className="self-end inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-xs font-bold text-[var(--muted)] hover:border-[var(--green)] hover:text-[var(--green)] disabled:opacity-50">{disabled ? <Loader2 className="size-3 animate-spin" /> : <Save className="size-3" />} Koreksi stok</button></div>}
        {low && <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-amber-700"><TriangleAlert className="size-3.5" /> Segera tambah stok sebelum habis.</p>}
      </article>
    })}
  </div>
}

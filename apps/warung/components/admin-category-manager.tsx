"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Check, Loader2, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { deleteAdminCategory, saveAdminCategory } from "@/app/actions/admin"
import type { Category } from "@/lib/types"

export function AdminCategoryManager({ storeId, categories }: { storeId: string; categories: Category[] }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [name, setName] = useState("")
  const [editing, setEditing] = useState<string | null>(null)
  const [editName, setEditName] = useState("")

  function save(id?: string, value = name, sortOrder = categories.length + 1) {
    start(async () => {
      const result = await saveAdminCategory(storeId, { id, name: value, sort_order: sortOrder })
      if (result.ok) {
        toast.success(result.message)
        setName("")
        setEditing(null)
        router.refresh()
      } else toast.error(result.message)
    })
  }

  function remove(id: string) {
    if (!window.confirm("Hapus kategori ini? Menu akan menjadi tanpa kategori.")) return
    start(async () => {
      const result = await deleteAdminCategory(storeId, id)
      if (result.ok) { toast.success(result.message); router.refresh() } else toast.error(result.message)
    })
  }

  return <div className="space-y-4">
    <div className="flex gap-3"><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nama kategori baru" className="seller-input w-full text-sm" /><button type="button" onClick={() => save()} disabled={pending} className="seller-btn shrink-0">{pending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />} Tambah</button></div>
    <div className="rounded-2xl border border-[var(--line)] bg-white"><ul className="divide-y divide-[var(--line)]">{categories.map((category) => <li key={category.id} className="flex items-center gap-3 p-4">{editing === category.id ? <><input value={editName} onChange={(event) => setEditName(event.target.value)} className="seller-input min-w-0 flex-1 text-sm" /><button type="button" onClick={() => save(category.id, editName, category.sort_order)} disabled={pending} className="rounded-lg bg-[var(--green)] p-2 text-white"><Check className="size-4" /></button></> : <><span className="min-w-0 flex-1 font-bold">{category.name}</span><button type="button" onClick={() => { setEditing(category.id); setEditName(category.name) }} className="rounded-lg border border-[var(--line)] px-3 py-2 text-xs font-bold">Ubah</button><button type="button" onClick={() => remove(category.id)} disabled={pending} className="rounded-lg p-2 text-red-600"><Trash2 className="size-4" /></button></>}</li>)}</ul>{categories.length === 0 && <p className="p-8 text-center text-sm text-[var(--muted)]">Belum ada kategori.</p>}</div>
  </div>
}

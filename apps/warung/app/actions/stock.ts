"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { requireOwner } from "@/lib/guard"
import type { ActionResult } from "@/lib/guard"

const stockInput = z.object({
  itemId: z.string().uuid(),
  type: z.enum(["masuk", "keluar", "koreksi"]),
  amount: z.number().int().min(1).max(100000),
  note: z.string().trim().max(200).optional(),
})

export async function changeStock(input: z.input<typeof stockInput>): Promise<ActionResult> {
  const parsed = stockInput.safeParse(input)
  if (!parsed.success) return { ok: false, message: "Data stok tidak valid." }
  const owner = await requireOwner()
  if ("error" in owner) return { ok: false, message: owner.error ?? "Profil toko belum dibuat." }

  const { error } = await owner.supabase.rpc("change_menu_stock", {
    p_item_id: parsed.data.itemId,
    p_type: parsed.data.type,
    p_amount: parsed.data.amount,
    p_note: parsed.data.note ?? null,
  })
  if (error) return { ok: false, message: `Gagal mengubah stok: ${error.message}` }

  revalidatePath("/")
  revalidatePath("/dashboard")
  revalidatePath("/dashboard/menu")
  revalidatePath("/dashboard/stok")
  revalidatePath("/admin/stok")
  return { ok: true, message: "Stok berhasil diperbarui." }
}

export async function getStockLogs() {
  const owner = await requireOwner()
  if ("error" in owner) return { error: owner.error, logs: [] }
  const { data, error } = await owner.supabase
    .from("stock_logs")
    .select("id, menu_item_id, store_id, type, amount, stock_before, stock_after, note, actor_id, created_at, menu_items(name)")
    .eq("store_id", owner.storeId)
    .order("created_at", { ascending: false })
    .limit(100)
  if (error) return { error: error.message, logs: [] }
  return { logs: (data ?? []).map((row) => ({ ...row, menu_name: (row.menu_items as { name?: string } | null)?.name })) }
}

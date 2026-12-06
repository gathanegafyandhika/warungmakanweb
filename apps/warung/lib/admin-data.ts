import { requireAdmin } from "@/lib/admin"
import type { Category, MenuItem, Store, UserProfile } from "@/lib/types"

export type AdminSeller = UserProfile & {
  store: Pick<Store, "id" | "name" | "is_open" | "address"> | null
}

export type AdminStore = Pick<Store, "id" | "owner_id" | "name" | "address" | "is_open">

export async function getAdminStoreMenu(storeId: string) {
  const admin = await requireAdmin()
  if ("error" in admin) return null
  const [{ data: store }, { data: categories }, { data: menu }] = await Promise.all([
    admin.supabase.from("store").select("*").eq("id", storeId).maybeSingle(),
    admin.supabase.from("categories").select("id, name, sort_order").eq("store_id", storeId).order("sort_order"),
    admin.supabase.from("menu_items").select("id, store_id, category_id, name, description, price, image_url, is_available, track_stock, stock, daily_stock, minimum_stock, stock_unit, sort_order").eq("store_id", storeId).order("sort_order"),
  ])
  if (!store) return null
  return { store: store as Store, categories: (categories ?? []) as Category[], menu: (menu ?? []) as MenuItem[] }
}

export type AdminStockItem = Pick<MenuItem, "id" | "store_id" | "name" | "stock" | "daily_stock" | "minimum_stock" | "stock_unit" | "track_stock"> & { store_name: string }

export type AdminAuditLog = {
  id: number
  action: "INSERT" | "UPDATE" | "DELETE" | string
  entity_type: string
  entity_id: string | null
  actor_id: string | null
  actor_email: string | null
  actor_role: string | null
  old_data: Record<string, unknown> | null
  new_data: Record<string, unknown> | null
  created_at: string
}

export type AdminStats = {
  stores: number
  openStores: number
  menus: number
  auditLogs: number
}

export async function getAdminLogs(limit = 100) {
  const admin = await requireAdmin()
  if ("error" in admin) return []

  const { data } = await admin.supabase
    .from("audit_logs")
    .select("id, action, entity_type, entity_id, actor_id, actor_email, actor_role, old_data, new_data, created_at")
    .order("created_at", { ascending: false })
    .limit(limit)

  return (data ?? []) as AdminAuditLog[]
}

export async function getAdminStore(storeId: string) {
  const admin = await requireAdmin()
  if ("error" in admin) return null

  const { data } = await admin.supabase.from("store").select("*").eq("id", storeId).maybeSingle()
  return (data as Store | null) ?? null
}

export async function getAdminData() {
  const admin = await requireAdmin()
  if ("error" in admin) return null

  const supabase = admin.supabase
  const [{ data: profiles }, { data: stores }, { count: menuCount }, { data: menuItems }, { count: auditLogCount }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, email, full_name, role, is_active, created_at")
      .eq("role", "seller")
      .order("created_at", { ascending: false }),
    supabase
      .from("store")
      .select("id, owner_id, name, address, is_open")
      .order("updated_at", { ascending: false }),
    supabase.from("menu_items").select("id", { count: "exact", head: true }),
    supabase.from("menu_items").select("id, store_id, name, stock, daily_stock, minimum_stock, stock_unit, track_stock"),
    supabase.from("audit_logs").select("id", { count: "exact", head: true }),
  ])

  const storesByOwner = new Map((stores ?? []).map((store) => [store.owner_id, store]))
  const sellers = (profiles ?? []).map((profile) => ({
    ...(profile as UserProfile),
    store: storesByOwner.get(profile.id) ?? null,
  })) as AdminSeller[]

  return {
    sellers,
    stores: (stores ?? []) as AdminStore[],
    stockItems: (menuItems ?? []).map((item) => ({
      ...(item as Omit<AdminStockItem, "store_name">),
      store_name: (stores ?? []).find((store) => store.id === item.store_id)?.name ?? "Warung tidak dikenal",
    })) as AdminStockItem[],
    stats: {
      stores: (stores ?? []).length,
      openStores: (stores ?? []).filter((store) => store.is_open).length,
      menus: menuCount ?? 0,
      auditLogs: auditLogCount ?? 0,
    } satisfies AdminStats,
  }
}

export type Category = {
  id: string
  name: string
  sort_order: number
}

export type MenuItem = {
  id: string
  store_id?: string
  category_id: string | null
  name: string
  description: string | null
  price: number
  image_url: string | null
  is_available: boolean
  created_at?: string
  track_stock?: boolean
  stock?: number
  daily_stock?: number
  minimum_stock?: number
  stock_unit?: string
  sort_order: number
}

export type StockLog = {
  id: number
  menu_item_id: string
  store_id: string
  type: "masuk" | "keluar" | "koreksi" | "reset_harian"
  amount: number
  stock_before: number
  stock_after: number
  note: string | null
  actor_id: string | null
  created_at: string
  menu_name?: string
}

/**
 * Calculates the effective public availability of a menu.
 *
 * `is_available` is the manual switch, while stock is an additional
 * restriction when stock tracking is enabled. Both conditions must pass.
 */
export function isMenuAvailable(item: MenuItem) {
  return item.is_available && (!item.track_stock || (item.stock ?? 0) > 0)
}

export function isStockLow(item: MenuItem) {
  return Boolean(item.track_stock && (item.stock ?? 0) <= (item.minimum_stock ?? 0) && (item.stock ?? 0) > 0)
}

export type UserRole = "admin" | "seller"

export type UserProfile = {
  id: string
  email: string
  full_name: string | null
  role: UserRole
  is_active: boolean
  created_at: string
}

export type Store = {
  id: string
  owner_id: string
  name: string
  tagline: string | null
  address: string
  latitude: number
  longitude: number
  whatsapp: string | null
  instagram: string | null
  opening_hours: string | null
  google_maps_url: string | null
  google_rating: number | null
  google_review_count: number | null
  is_open: boolean
}

export const demoStore: Store = {
  id: "demo-store",
  owner_id: "demo-owner",
  name: "Warung Nasi Bu'Sul",
  tagline: "Masakan rumahan, rasa yang selalu dirindukan.",
  address: "Jl. Sumbersari Gg. II, Sumbersari, Kec. Lowokwaru, Kota Malang, Jawa Timur 65145",
  latitude: -7.9532276,
  longitude: 112.6086409,
  whatsapp: "0821-3109-2076",
  instagram: "@warungnasibusul",
  opening_hours: "Senin sampai Sabtu, pukul 06.00 sampai 15.00",
  google_maps_url: "https://www.google.com/maps/place/Warung+Makan+Bu+SUL/@-7.9532223,112.606066,17z/data=!3m1!4b1!4m6!3m5!1s0x2e78827aafa573ff:0x34c2932d9f724f43!8m2!3d-7.9532276!4d112.6086409!16s%2Fg%2F11bxfqgfmv?hl=id&entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D",
  google_rating: 4.8,
  google_review_count: 18,
  is_open: true,
}

export const demoCategories: Category[] = [
  { id: "cat-nasi", name: "Nasi & Lauk", sort_order: 1 },
  { id: "cat-sayur", name: "Sayur", sort_order: 2 },
  { id: "cat-minum", name: "Minuman", sort_order: 3 },
]

export const demoMenu: MenuItem[] = [
  {
    id: "menu-1",
    category_id: "cat-nasi",
    name: "Nasi Campur Nusa",
    description: "Nasi hangat, ayam suwir, telur bumbu bali, dan sambal.",
    price: 18000,
    image_url: "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=900&q=85",
    is_available: true,
    sort_order: 1,
  },
  {
    id: "menu-2",
    category_id: "cat-nasi",
    name: "Ayam Goreng Kremes",
    description: "Ayam ungkep gurih dengan kremesan renyah dan lalapan.",
    price: 22000,
    image_url: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85",
    is_available: true,
    sort_order: 2,
  },
  {
    id: "menu-3",
    category_id: "cat-sayur",
    name: "Sayur Asem",
    description: "Kuah segar dengan jagung, kacang panjang, dan melinjo.",
    price: 10000,
    image_url: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85",
    is_available: true,
    sort_order: 3,
  },
  {
    id: "menu-4",
    category_id: "cat-minum",
    name: "Es Teh Jawa",
    description: "Teh melati dingin dengan gula batu.",
    price: 5000,
    image_url: null,
    is_available: false,
    sort_order: 4,
  },
]

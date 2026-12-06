"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { blankToNull, firstIssue, type ActionResult } from "@/lib/guard"
import { storeSchema, type StoreInput } from "@/lib/validators"

function revalidatePublic() {
  revalidatePath("/")
  revalidatePath("/dashboard")
}

export async function createStore(): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { ok: false, message: "Sesi berakhir. Silakan login ulang." }

  const { data: existing } = await supabase
    .from("store")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle()

  if (existing) return { ok: true, message: "Profil toko sudah ada." }

  const { error } = await supabase.from("store").insert({
    owner_id: user.id,
    name: "Warung Nasi Bu'Sul",
    tagline: "Masakan rumahan, rasa yang selalu dirindukan.",
    address: "Jl. Sumbersari Gg. II, Sumbersari, Kec. Lowokwaru, Kota Malang, Jawa Timur 65145",
    latitude: -7.9532276,
    longitude: 112.6086409,
    whatsapp: "0821-3109-2076",
    instagram: "@warungnasibusul",
    google_maps_url: "https://www.google.com/maps/place/Warung+Makan+Bu+SUL/@-7.9532223,112.606066,17z/data=!3m1!4b1!4m6!3m5!1s0x2e78827aafa573ff:0x34c2932d9f724f43!8m2!3d-7.9532276!4d112.6086409!16s%2Fg%2F11bxfqgfmv?hl=id&entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D",
    google_rating: 4.8,
    google_review_count: 18,
    opening_hours: "Senin sampai Sabtu, pukul 06.00 sampai 15.00",
    is_open: true,
  })

  if (error) return { ok: false, message: `Gagal membuat profil: ${error.message}` }

  revalidatePublic()
  return { ok: true, message: "Profil toko dibuat. Lengkapi datanya ya." }
}

export async function saveStore(input: StoreInput): Promise<ActionResult> {
  const parsed = storeSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { ok: false, message: "Sesi berakhir. Silakan login ulang." }

  const payload = {
    name: parsed.data.name,
    tagline: blankToNull(parsed.data.tagline),
    address: parsed.data.address,
    latitude: parsed.data.latitude,
    longitude: parsed.data.longitude,
    whatsapp: blankToNull(parsed.data.whatsapp),
    instagram: blankToNull(parsed.data.instagram),
    google_maps_url: blankToNull(parsed.data.google_maps_url),
    google_rating: parsed.data.google_rating ?? null,
    google_review_count: parsed.data.google_review_count ?? null,
    opening_hours: blankToNull(parsed.data.opening_hours),
    is_open: parsed.data.is_open,
    updated_at: new Date().toISOString(),
  }

  const { data: existing } = await supabase
    .from("store")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle()

  const { error } = existing
    ? await supabase.from("store").update(payload).eq("id", existing.id)
    : await supabase.from("store").insert({ ...payload, owner_id: user.id })

  if (error) return { ok: false, message: `Gagal menyimpan: ${error.message}` }

  revalidatePublic()
  revalidatePath("/dashboard/profil")
  return { ok: true, message: "Profil toko tersimpan." }
}

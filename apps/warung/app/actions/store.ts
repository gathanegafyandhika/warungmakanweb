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
    name: "Warung Nasi Bu\u2019Sul",
    tagline: "Masakan rumahan, rasa yang selalu dirindukan.",
    address: "Jl. Sumbersari Gg. II, Sumbersari, Kec. Lowokwaru, Kota Malang, Jawa Timur 65145",
    latitude: -7.9771,
    longitude: 112.6341,
    whatsapp: "0821-3109-2076",
    instagram: "@warungnasibusul",
    opening_hours: "Senin\u2013Sabtu \u00b7 06.00\u201315.00",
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

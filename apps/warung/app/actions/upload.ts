"use server"

import { requireOwner } from "@/lib/guard"
import { requireAdmin } from "@/lib/admin"
import type { SupabaseClient } from "@supabase/supabase-js"

const MAX_BYTES = 2 * 1024 * 1024
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"])

type UploadData = {
  path: string
  token: string
}

export type UploadResult =
  | ({ ok: true } & UploadData)
  | { ok: false; message: string }

type VerifyResult =
  | { ok: true; publicUrl: string }
  | { ok: false; message: string }

function matchesImageSignature(bytes: Uint8Array, contentType: string) {
  if (contentType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  }

  if (contentType === "image/png") {
    return [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every(
      (value, index) => bytes[index] === value,
    )
  }

  return (
    contentType === "image/webp" &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  )
}

export async function createMenuImageUpload(
  storeId: string,
  contentType: string,
  size: number,
): Promise<UploadResult> {
  if (
    typeof storeId !== "string" ||
    typeof contentType !== "string" ||
    !ALLOWED_TYPES.has(contentType)
  ) {
    return { ok: false, message: "Gunakan foto JPG, PNG, atau WebP." }
  }

  if (!Number.isFinite(size) || size <= 0 || size > MAX_BYTES) {
    return { ok: false, message: "Ukuran foto maksimal 2 MB." }
  }

  const owner = await requireOwner()
  let client: SupabaseClient
  let authorizedStoreId = ""
  if ("error" in owner) {
    const admin = await requireAdmin()
    if ("error" in admin) return { ok: false, message: admin.error ?? "Akses ditolak." }
    client = admin.supabase
    const { data: store } = await client.from("store").select("id").eq("id", storeId).maybeSingle()
    if (!store) return { ok: false, message: "Warung tidak ditemukan." }
    authorizedStoreId = store.id
  } else {
    client = owner.supabase
    authorizedStoreId = owner.storeId
  }

  if (storeId !== authorizedStoreId) {
    return { ok: false, message: "Kamu tidak memiliki akses ke toko ini." }
  }

  const extension = contentType === "image/jpeg" ? "jpg" : contentType.slice(6)
  const path = `${authorizedStoreId}/${crypto.randomUUID()}.${extension}`
  const { data, error } = await client.storage
    .from("menu-images")
    .createSignedUploadUrl(path, { upsert: false })

  if (error || !data) {
    return {
      ok: false,
      message: `Gagal menyiapkan upload: ${error?.message ?? "Storage tidak tersedia."}`,
    }
  }

  return {
    ok: true,
    path: data.path,
    token: data.token,
  }
}

export async function verifyMenuImageUpload(
  storeId: string,
  path: string,
  contentType: string,
): Promise<VerifyResult> {
  const extension = contentType === "image/jpeg" ? "jpg" : contentType.slice(6)
  const fileNamePattern = new RegExp(
    `^[a-f0-9-]{36}\\.${extension}$`,
    "i",
  )
  if (
    typeof storeId !== "string" ||
    typeof path !== "string" ||
    !ALLOWED_TYPES.has(contentType) ||
    !path.startsWith(`${storeId}/`) ||
    path.split("/").length !== 2 ||
    !fileNamePattern.test(path.split("/")[1] ?? "")
  ) {
    return { ok: false, message: "File foto tidak valid." }
  }

  const owner = await requireOwner()
  let client: SupabaseClient
  let authorizedStoreId = ""
  if ("error" in owner) {
    const admin = await requireAdmin()
    if ("error" in admin) return { ok: false, message: admin.error ?? "Akses ditolak." }
    client = admin.supabase
    authorizedStoreId = storeId
  } else {
    client = owner.supabase
    authorizedStoreId = owner.storeId
  }
  if (storeId !== authorizedStoreId) {
    return { ok: false, message: "Kamu tidak memiliki akses ke toko ini." }
  }

  // Read the object back through the authenticated server client. This keeps
  // MIME/signature validation server-side even though the bytes bypass Vercel.
  const { data: file, error } = await client.storage
    .from("menu-images")
    .download(path)
  const signature = file
    ? new Uint8Array(await file.slice(0, 12).arrayBuffer())
    : new Uint8Array()
  const valid =
    !error &&
    file &&
    file.size > 0 &&
    file.size <= MAX_BYTES &&
    matchesImageSignature(signature, contentType)

  if (!valid) {
    await client.storage.from("menu-images").remove([path])
    return { ok: false, message: "File foto tidak valid." }
  }

  const { data: publicUrl } = client.storage
    .from("menu-images")
    .getPublicUrl(path)
  return { ok: true, publicUrl: publicUrl.publicUrl }
}

export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value)
}

export function googleMapsUrl(latitude: number, longitude: number) {
  return `https://www.google.com/maps?q=${latitude},${longitude}`
}

export function formatOpeningHours(value: string | null | undefined, fallback = "Jam operasional belum diatur") {
  const raw = value?.trim()
  if (!raw) return fallback

  const compact = raw.replace(/\s+/g, " ")
  if (/^Senin\s*(?:[?·•–—-]\s*)?Sabtu\s*(?:[?·•]\s*)?06\.00\s*(?:[?–—-]\s*)?15\.00$/i.test(compact)) {
    return "Senin sampai Sabtu, pukul 06.00 sampai 15.00"
  }

  return compact
    .replace(/\s*[·•]\s*/g, ", ")
    .replace(/\s*[–—-]\s*/g, " sampai ")
    .replace(/\s+/g, " ")
    .trim()
}

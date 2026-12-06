"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { LocateFixed, Loader2, Save } from "lucide-react"
import { saveAdminStore } from "@/app/actions/admin"
import { saveStore } from "@/app/actions/store"
import { LocationPickerMap } from "@/components/location-picker-map"
import type { Store } from "@/lib/types"

export function LocationPicker({ store, adminMode = false }: { store: Store; adminMode?: boolean }) {
  const [latitude, setLatitude] = useState(store.latitude)
  const [longitude, setLongitude] = useState(store.longitude)
  const [pending, start] = useTransition()

  function useMyLocation() {
    if (!navigator.geolocation) {
      toast.error("Browser ini tidak mendukung lokasi.")
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(Number(position.coords.latitude.toFixed(6)))
        setLongitude(Number(position.coords.longitude.toFixed(6)))
        toast.success("Lokasi ditemukan. Jangan lupa simpan.")
      },
      () => toast.error("Lokasi tidak bisa diakses. Izinkan lokasi di browser."),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  function submit() {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      toast.error("Latitude dan longitude harus berupa angka.")
      return
    }
    start(async () => {
      const values = {
        name: store.name,
        tagline: store.tagline ?? "",
        address: store.address,
        latitude,
        longitude,
        whatsapp: store.whatsapp ?? "",
        instagram: store.instagram ?? "",
        google_maps_url: store.google_maps_url ?? "",
        gofood_url: store.gofood_url ?? "",
        google_rating: store.google_rating ?? null,
        google_review_count: store.google_review_count ?? null,
        opening_hours: store.opening_hours ?? "",
        is_open: store.is_open,
      }
      const result = adminMode ? await saveAdminStore(store.id, values) : await saveStore(values)
      if (result.ok) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  return (
    <div className="space-y-4">
      <div className="seller-panel grid gap-6 p-5 lg:grid-cols-[.68fr_1.32fr] lg:p-6">
        <div className="space-y-5">
          <div>
            <label htmlFor="latitude" className="mb-2 block text-sm font-semibold">
            Latitude
          </label>
          <input
            id="latitude"
            type="number"
            step="any"
            value={Number.isFinite(latitude) ? latitude : ""}
            onChange={(event) => setLatitude(Number(event.target.value))}
            className="seller-input w-full text-sm"
          />
          </div>
          <div>
            <label htmlFor="longitude" className="mb-2 block text-sm font-semibold">
            Longitude
          </label>
          <input
            id="longitude"
            type="number"
            step="any"
            value={Number.isFinite(longitude) ? longitude : ""}
            onChange={(event) => setLongitude(Number(event.target.value))}
            className="seller-input w-full text-sm"
          />
          </div>
          <button
            onClick={useMyLocation}
            type="button"
            className="seller-btn seller-btn-outline w-full"
          >
            <LocateFixed className="size-4" /> Gunakan lokasi saya
          </button>
          <button
            onClick={submit}
            disabled={pending}
            type="button"
            className="seller-btn w-full disabled:opacity-60"
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Simpan lokasi
          </button>
          <p className="text-xs leading-relaxed text-[var(--muted)]">
            Klik peta atau geser marker untuk memindahkan titik. Angka latitude dan
            longitude ikut berubah otomatis.
          </p>
        </div>
        <LocationPickerMap
          latitude={latitude}
          longitude={longitude}
          onChange={(lat, lng) => {
            setLatitude(Number(lat.toFixed(6)))
            setLongitude(Number(lng.toFixed(6)))
          }}
        />
      </div>
      <div className="seller-panel flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
        <div><p className="font-bold">Titik saat ini</p><p className="mt-1 text-xs text-[var(--muted)]">{latitude.toFixed(6)}, {longitude.toFixed(6)}</p></div>
        <Link href={`https://www.google.com/maps?q=${latitude},${longitude}`} target="_blank" rel="noreferrer" className="seller-btn seller-btn-outline">Cek di Google Maps</Link>
      </div>
    </div>
  )
}

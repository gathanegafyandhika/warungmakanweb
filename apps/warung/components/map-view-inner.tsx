"use client"

import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import type { Store } from "@/lib/types"

const markerIcon = L.divIcon({
  className: "busul-map-marker",
  html: '<span class="busul-map-marker__dot"></span>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
})

export default function MapViewInner({ store, compact }: { store: Store; compact?: boolean }) {
  return (
    <div className={`busul-map ${compact ? "h-64 overflow-hidden rounded-[1.35rem]" : "h-[25rem] overflow-hidden rounded-[1.75rem]"}`}>
      <MapContainer
        center={[store.latitude, store.longitude]}
        zoom={16}
        scrollWheelZoom={false}
        className="z-0 h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[store.latitude, store.longitude]} icon={markerIcon}>
          <Popup>
            <strong>{store.name}</strong>
            <br />
            {store.address}
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  )
}

"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Boxes, LayoutDashboard, LogOut, MapPin, Menu, Settings2, Store, Tags, X } from "lucide-react"
import { useState } from "react"
import { signOut } from "@/app/actions/auth"
import type { Store as StoreType } from "@/lib/types"
import { cn } from "@/lib/cn"

const navigation = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/dashboard/profil", label: "Profil toko", icon: Store },
  { href: "/dashboard/lokasi", label: "Lokasi", icon: MapPin },
  { href: "/dashboard/menu", label: "Menu", icon: Menu },
  { href: "/dashboard/stok", label: "Stok harian", icon: Boxes },
  { href: "/dashboard/kategori", label: "Kategori", icon: Tags },
]

export function DashboardShell({ children, store, email }: { children: React.ReactNode; store: StoreType | null; email: string }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <div className="seller-app">
      <aside className="seller-sidebar" data-open={open}>
        <div className="flex items-center justify-between px-2">
          <Link href="/" className="seller-brand">warungmakanbusul<span className="text-[var(--lime)]">.</span></Link>
          <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-white/60 hover:bg-white/10 lg:hidden" aria-label="Tutup menu"><X className="size-5" /></button>
        </div>
        <div className="seller-who mt-8 p-4">
          <p className="eyebrow text-[var(--lime)]">Toko aktif</p>
          <p className="mt-2 truncate text-sm font-bold">{store?.name ?? "Profil belum ada"}</p>
          <p className="mt-1 truncate text-xs text-white/55">{email}</p>
        </div>
        <nav className="mt-6 flex-1 space-y-1">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href))
            return <Link key={href} href={href} onClick={() => setOpen(false)} className="seller-nav-link" data-active={active}><Icon className="size-[1.1rem]" />{label}</Link>
          })}
        </nav>
        <div className="space-y-2">
          <Link href="/" target="_blank" className="seller-nav-link border border-white/15"><Store className="size-[1.1rem]" />Lihat halaman publik</Link>
          <form action={signOut}><button className="seller-nav-link w-full"><LogOut className="size-[1.1rem]" />Keluar</button></form>
        </div>
      </aside>
      {open && <button className="fixed inset-0 z-20 bg-black/30 lg:hidden" onClick={() => setOpen(false)} aria-label="Tutup sidebar" />}
      <div className="seller-shell-offset">
        <header className="seller-topbar sticky top-0 z-10 flex items-center justify-between px-5 backdrop-blur lg:px-9">
          <button onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-[var(--cream)] lg:hidden" aria-label="Buka menu"><Menu className="size-5" /></button>
          <div className="hidden text-sm font-semibold text-[var(--muted)] lg:block">Kelola warung dengan lebih mudah.</div>
          <Link href="/dashboard/profil" className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--cream)] hover:text-[var(--green)]" aria-label="Pengaturan profil"><Settings2 className="size-5" /></Link>
        </header>
        <main className="seller-main mx-auto">{children}</main>
      </div>
    </div>
  )
}

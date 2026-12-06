"use client"

import { useMemo, useState, type ChangeEvent } from "react"
import {
  ArrowUpRight,
  Camera,
  Clock3,
  MapPin,
  MessageCircle,
  Quote,
  Search,
  Star,
  Utensils,
} from "lucide-react"
import { MapView } from "@/components/map-view"
import { formatOpeningHours, formatRupiah, googleMapsUrl } from "@/lib/format"
import { isMenuAvailable, type Category, type MenuItem, type Store } from "@/lib/types"

function whatsappUrl(value: string | null) {
  const phone = value?.replace(/\D/g, "")
  return phone ? `https://wa.me/${phone}` : "#kontak"
}

const publicComments = [
  {
    name: "Dina",
    detail: "Pelanggan setia",
    text: "Masakannya terasa seperti masakan rumah sendiri. Lauknya enak dan sambalnya bikin ingin tambah nasi.",
  },
  {
    name: "Rizky",
    detail: "Pelanggan lokal",
    text: "Pilihan menunya lengkap, porsinya pas, dan rasanya konsisten. Cocok untuk makan pagi sebelum beraktivitas.",
  },
  {
    name: "Sari",
    detail: "Pelanggan baru",
    text: "Pelayanannya ramah dan tempatnya nyaman. Sekarang Warung Makan Bu SUL jadi salah satu tempat makan favorit saya.",
  },
]

function MenuCard({ item, categories, index }: { item: MenuItem; categories: Category[]; index: number }) {
  const category = categories.find((entry) => entry.id === item.category_id)?.name
  const available = isMenuAvailable(item)

  return (
    <article className={`menu-card reveal reveal-delay-${(index % 3) + 1} overflow-hidden rounded-3xl border-[1.5px] border-[var(--line)] bg-white p-4 ${!available ? "sold" : ""}`}>
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-[var(--placeholder)]">
        {item.image_url ? (
          <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-[var(--green)]/30">
            <Utensils className="size-14" />
          </div>
        )}
        {!available && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--paper)]/60">
            <span className="rounded-full bg-[var(--green)] px-4 py-2 text-xs font-bold text-white">Habis hari ini</span>
          </div>
        )}
      </div>
      <div className="mt-5 flex items-start justify-between gap-3">
        <div>
          <h3 className="display text-2xl text-[var(--ink)]">{item.name}</h3>
          {category && <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[var(--orange)]">{category}</p>}
        </div>
        <span className="shrink-0 font-bold text-[var(--green)]">{formatRupiah(item.price)}</span>
      </div>
      {item.description && <p className="mt-2 px-0.5 text-sm leading-relaxed text-[var(--muted)]">{item.description}</p>}
    </article>
  )
}

export function PublicHome({ store, categories, menu }: { store: Store; categories: Category[]; menu: MenuItem[] }) {
  const [activeCategory, setActiveCategory] = useState("Semua")
  const [search, setSearch] = useState("")
  const filtered = useMemo(
    () =>
      menu.filter((item) => {
        const categoryMatch = activeCategory === "Semua" || categories.find((category) => category.id === item.category_id)?.name === activeCategory
        const searchMatch = `${item.name} ${item.description ?? ""}`.toLowerCase().includes(search.toLowerCase())
        return categoryMatch && searchMatch
      }),
    [activeCategory, categories, menu, search],
  )
  const featuredMenu = menu.filter((item) => {
    if (!isMenuAvailable(item)) return false
    if (activeCategory === "Semua") return true
    return categories.find((category) => category.id === item.category_id)?.name === activeCategory
  }).slice(0, 3)
  const heroImage = menu.find((item) => item.image_url)?.image_url ?? "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=90"
  const instagramUrl = store.instagram ? `https://instagram.com/${store.instagram.replace(/^@/, "")}` : "#kontak"

  return (
    <main className="overflow-hidden bg-[var(--paper)]">
      <section className="relative overflow-hidden bg-[var(--green)] text-white">
        <div className="pointer-events-none absolute -right-36 -top-80 size-[44rem] rounded-full border-[4.5rem] border-[#3540a9]" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 size-72 rounded-full bg-[var(--lime)]/15 blur-3xl" />
        <nav className="relative z-10 mx-auto flex max-w-[1100px] items-center justify-between px-5 py-6 sm:px-8 lg:py-8">
          <a href="#atas" className="display text-[1.7rem] text-white">{store.name}<span className="text-[var(--lime)]">.</span></a>
          <div className="hidden items-center gap-8 text-sm font-semibold text-[var(--soft-blue)] sm:flex">
            <a className="border-b-2 border-transparent py-1 transition hover:border-[var(--lime)] hover:text-white" href="#menu">Menu</a>
            <a className="border-b-2 border-transparent py-1 transition hover:border-[var(--lime)] hover:text-white" href="#lokasi">Lokasi</a>
            <a className="border-b-2 border-transparent py-1 transition hover:border-[var(--lime)] hover:text-white" href="#kontak">Kontak</a>
          </div>
        </nav>

        <div id="atas" className="relative z-10 mx-auto grid max-w-[1100px] gap-12 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:gap-16 lg:pb-28 lg:pt-16">
          <div className="reveal">
            <div className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold ${store.is_open ? "bg-[var(--lime)] text-[var(--green)]" : "bg-[var(--soft-blue)] text-[var(--green)]"}`}>
              <span className={`size-2 rounded-full ${store.is_open ? "bg-[var(--green)]" : "bg-[var(--orange)]"}`} />
              {store.is_open ? "Sedang buka" : "Sedang tutup"}
            </div>
            <h1 className="display mt-6 max-w-3xl text-[clamp(3.5rem,7vw,5.75rem)] leading-[1.02] text-white">{store.name}</h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-[var(--soft-blue)]">{store.tagline ?? "Masakan rumahan, rasa yang selalu dirindukan."}</p>
            <div className="mt-7 flex items-center gap-3 text-sm font-bold text-white"><Clock3 className="size-5 text-[var(--lime)]" />{formatOpeningHours(store.opening_hours)}</div>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#menu" className="inline-flex h-13 items-center gap-2 rounded-full bg-[var(--lime)] px-8 text-sm font-bold text-[var(--green)] transition hover:-translate-y-1 hover:shadow-lg hover:shadow-black/20">Lihat menu <ArrowUpRight className="size-4" /></a>
              <a href="#lokasi" className="inline-flex h-13 items-center gap-2 rounded-full border border-white/70 px-8 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-white/10">Lihat lokasi</a>
            </div>
          </div>

          <div className="reveal reveal-delay-2 relative mx-auto w-full max-w-[30rem] pb-8 lg:mr-4">
            <div className="absolute -right-16 top-0 size-[30rem] rounded-full bg-[#3540a9]" />
            <div className="relative aspect-[520/570] rotate-2 overflow-hidden rounded-[2rem] bg-[var(--placeholder)] shadow-2xl shadow-black/25">
              <img src={heroImage} alt={`Hidangan ${store.name}`} className="h-full w-full object-cover" />
            </div>
            <div className="absolute -bottom-1 -left-5 rounded-2xl bg-[var(--lime)] px-6 py-4 text-[var(--green)] shadow-xl shadow-black/20 sm:-left-8"><p className="display text-2xl">Dari dapur kami</p><p className="text-xs font-bold">Hangat, segar, setiap hari</p></div>
          </div>
        </div>
        <div className="zig absolute bottom-0 left-0 right-0" />
      </section>

      <section className="bg-[var(--lime)] px-5 py-8 sm:px-8">
        <div className="mx-auto grid max-w-[1100px] gap-6 sm:grid-cols-[1fr_1.4fr_1fr] sm:gap-8">
          <div><p className="text-xs font-extrabold uppercase tracking-wider text-[var(--green)]">Jam buka</p><p className="mt-1 font-bold text-[var(--ink)]">{formatOpeningHours(store.opening_hours)}</p></div>
          <div><p className="text-xs font-extrabold uppercase tracking-wider text-[var(--green)]">Alamat</p><p className="mt-1 font-bold text-[var(--ink)]">{store.address}</p></div>
          <div className="sm:text-right"><p className="text-xs font-extrabold uppercase tracking-wider text-[var(--green)]">WhatsApp</p><p className="mt-1 font-bold text-[var(--ink)]">{store.whatsapp ?? "Tersedia saat jam buka"}</p></div>
        </div>
      </section>

      <section className="bg-[var(--paper)] px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-5 rounded-3xl border border-[var(--line)] bg-white p-5 shadow-sm sm:p-6">
          <div>
            <p className="eyebrow text-[var(--orange)]">Ulasan pelanggan</p>
            <div className="mt-2 flex items-center gap-3">
              <Star className="size-6 fill-[var(--orange)] text-[var(--orange)]" />
              <span className="display text-3xl font-bold text-[var(--ink)]">{store.google_rating?.toFixed(1) ?? "—"}</span>
              <span className="text-sm text-[var(--muted)]">{store.google_rating === null ? "Belum ada rating" : `dari 5 · ${store.google_review_count ?? 0} ulasan Google`}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {store.google_maps_url && <a href={store.google_maps_url} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--green)] px-5 text-sm font-bold text-white transition hover:bg-[var(--green-deep)]"><Star className="size-4" /> Lihat & beri rating di Google</a>}
          </div>
        </div>
      </section>

      <section className="bg-[var(--paper)] px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-[1100px]">
          <div className="mb-9 max-w-2xl">
            <p className="eyebrow text-[var(--orange)]">Cerita dari pelanggan</p>
            <h2 className="display mt-2 text-5xl text-[var(--ink)]">Komentar publik</h2>
            <p className="mt-4 leading-relaxed text-[var(--muted)]">Beberapa cerita pelanggan tentang rasa rumahan dan suasana hangat di {store.name}.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {publicComments.map((comment) => (
              <article key={comment.name} className="relative rounded-3xl border border-[var(--line)] bg-white p-6 shadow-sm">
                <Quote className="absolute right-5 top-5 size-8 text-[var(--orange)]/25" />
                <div className="mb-4 flex gap-1 text-[var(--orange)]" aria-label="5 dari 5 bintang">
                  {Array.from({ length: 5 }, (_, index) => <Star key={index} className="size-4 fill-current" />)}
                </div>
                <p className="min-h-28 text-sm leading-relaxed text-[var(--ink)]">“{comment.text}”</p>
                <div className="mt-5 border-t border-[var(--line)] pt-4">
                  <p className="font-bold text-[var(--green)]">{comment.name}</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">{comment.detail}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="menu" className="paper-grid px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-[1100px]">
          <div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="eyebrow text-[var(--orange)]">Dari dapur hari ini</p><h2 className="display mt-2 text-5xl text-[var(--ink)]">Menu favorit</h2></div>
            <a href="#daftar-menu" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--green)] hover:underline">Lihat semua menu <ArrowUpRight className="size-4" /></a>
          </div>
          <div className="mb-8 flex gap-2 overflow-x-auto pb-1">
            {categories.map((category) => <button key={category.id} type="button" onClick={() => setActiveCategory(category.name)} className={`whitespace-nowrap rounded-full border px-5 py-2.5 text-sm font-bold transition ${activeCategory === category.name ? "border-[var(--green)] bg-[var(--green)] text-white" : "border-[var(--line)] bg-white text-[var(--muted)] hover:border-[var(--green)] hover:text-[var(--green)]"}`}>{category.name}</button>)}
          </div>
          {featuredMenu.length === 0 ? <div className="rounded-3xl border border-dashed border-[var(--line)] bg-white p-16 text-center text-[var(--muted)]">Belum ada menu yang dipublikasikan.</div> : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{featuredMenu.map((item, index) => <MenuCard key={item.id} item={item} categories={categories} index={index} />)}</div>}
        </div>
      </section>

      <section id="daftar-menu" className="paper-grid border-t border-[var(--line)] px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-[1100px]">
          <div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow text-[var(--orange)]">Pilihan lengkap</p><h2 className="display mt-2 text-5xl text-[var(--ink)]">Semua menu</h2></div><p className="max-w-xs text-sm leading-relaxed text-[var(--muted)]">Kami masak dalam porsi kecil supaya setiap sajian tetap hangat dan segar.</p></div>
          <div className="mb-8 flex flex-col gap-4 border-b border-[var(--line)] pb-5 sm:flex-row sm:items-center">
            <div className="flex gap-2 overflow-x-auto pb-1"><button type="button" onClick={() => setActiveCategory("Semua")} className={`whitespace-nowrap rounded-full border px-5 py-2.5 text-sm font-bold transition ${activeCategory === "Semua" ? "border-[var(--green)] bg-[var(--green)] text-white" : "border-[var(--line)] bg-white text-[var(--muted)] hover:border-[var(--green)] hover:text-[var(--green)]"}`}>Semua</button>{categories.map((category) => <button type="button" key={category.id} onClick={() => setActiveCategory(category.name)} className={`whitespace-nowrap rounded-full border px-5 py-2.5 text-sm font-bold transition ${activeCategory === category.name ? "border-[var(--green)] bg-[var(--green)] text-white" : "border-[var(--line)] bg-white text-[var(--muted)] hover:border-[var(--green)] hover:text-[var(--green)]"}`}>{category.name}</button>)}</div>
            <label className="ml-auto flex min-w-56 items-center gap-2 rounded-full border border-[var(--line)] bg-white px-4 py-2.5 text-sm text-[var(--muted)] focus-within:border-[var(--green)]"><Search className="size-4" /><input value={search} onChange={(event: ChangeEvent<HTMLInputElement>) => setSearch(event.target.value)} placeholder="Cari menu..." className="w-full bg-transparent outline-none placeholder:text-[var(--muted)]" /></label>
          </div>
          {filtered.length === 0 ? <div className="rounded-3xl border border-dashed border-[var(--line)] p-16 text-center text-[var(--muted)]">{menu.length === 0 ? "Belum ada menu yang dipublikasikan." : "Menu yang kamu cari belum tersedia."}</div> : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((item, index) => <MenuCard key={item.id} item={item} categories={categories} index={index} />)}</div>}
          <div className="mt-16 flex flex-wrap items-center justify-between gap-5 text-lg font-bold text-[var(--ink)]"><span>Menu yang kamu cari belum tersedia?</span><a href={whatsappUrl(store.whatsapp)} target="_blank" rel="noreferrer" className="inline-flex h-13 items-center gap-2 rounded-full bg-[var(--green)] px-7 text-sm text-white transition hover:-translate-y-1 hover:bg-[var(--green-deep)]">Tanya via WhatsApp <ArrowUpRight className="size-4" /></a></div>
        </div>
      </section>

      <section id="lokasi" className="bg-[var(--paper)] px-5 py-20 sm:px-8 lg:py-28"><div className="mx-auto grid max-w-[1100px] gap-10 lg:grid-cols-[.85fr_1.15fr] lg:items-center"><div><p className="eyebrow text-[var(--orange)]">Mampir, yuk</p><h2 className="display mt-2 text-5xl leading-tight text-[var(--ink)]">Temukan kami<br /><span className="text-[var(--green)]">di Kota Malang.</span></h2><p className="mt-6 max-w-sm leading-relaxed text-[var(--muted)]">{store.address}</p><div className="mt-8 flex flex-wrap gap-3"> <a target="_blank" rel="noreferrer" href={store.google_maps_url ?? googleMapsUrl(store.latitude, store.longitude)} className="inline-flex h-13 items-center gap-2 rounded-full bg-[var(--green)] px-7 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-[var(--green-deep)]"><MapPin className="size-4" /> Buka di Google Maps</a>{store.google_maps_url && <a target="_blank" rel="noreferrer" href={store.google_maps_url} className="inline-flex h-13 items-center gap-2 rounded-full border border-[var(--green)] px-6 text-sm font-bold text-[var(--green)] transition hover:bg-[var(--green)] hover:text-white"><Star className="size-4" /> Beri rating</a>}</div></div><div className="overflow-hidden rounded-[2rem] border-[10px] border-white bg-white shadow-xl"><MapView store={store} /></div></div></section>
      <section id="kontak" className="bg-[var(--orange)] px-5 py-16 text-white sm:px-8"><div className="mx-auto flex max-w-[1100px] flex-col gap-8 sm:flex-row sm:items-center sm:justify-between"><div><p className="eyebrow text-white/70">Pesan meja atau tanya menu</p><h2 className="display mt-2 text-5xl">Sapa kami.</h2></div><div className="flex flex-wrap gap-3"><a target="_blank" rel="noreferrer" href={whatsappUrl(store.whatsapp)} className="inline-flex h-13 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-[var(--green)] transition hover:-translate-y-1"><MessageCircle className="size-4" /> WhatsApp</a>{store.instagram && <a target="_blank" rel="noreferrer" href={instagramUrl} className="inline-flex h-13 items-center gap-2 rounded-full border border-white/60 px-6 text-sm font-bold transition hover:-translate-y-1 hover:border-white"><Camera className="size-4" /> Instagram</a>}</div></div></section>
      <footer className="bg-[var(--green-deep)] px-5 py-8 text-white sm:px-8"><div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-5"><a href="#atas" className="display text-2xl">{store.name}<span className="text-[var(--lime)]">.</span></a><div className="flex gap-6 text-sm text-[var(--soft-blue)]"><a href="#menu" className="hover:text-white">Menu</a><a href="#lokasi" className="hover:text-white">Lokasi</a><a href="#kontak" className="hover:text-white">Kontak</a></div></div><div className="mx-auto mt-6 max-w-[1100px] border-t border-white/15 pt-5 text-xs text-[var(--soft-blue)]">© {new Date().getFullYear()} {store.name}. Dibuat dengan rasa.</div></footer>
    </main>
  )
}

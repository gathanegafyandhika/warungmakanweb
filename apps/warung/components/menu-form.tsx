"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Save } from "lucide-react"
import { toast } from "sonner"
import { saveMenu } from "@/app/actions/menu"
import type { ActionResult } from "@/lib/guard"
import { ImageUploader } from "@/components/image-uploader"
import type { Category, MenuItem } from "@/lib/types"
import { menuSchema, type MenuInput } from "@/lib/validators"

export function MenuForm({
  item,
  categories,
  storeId,
  onSave,
}: {
  item?: MenuItem
  categories: Category[]
  storeId: string
  onSave?: (values: MenuInput) => Promise<ActionResult>
}) {
  const [pending, start] = useTransition()
  const router = useRouter()
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<MenuInput>({
    resolver: zodResolver(menuSchema),
    defaultValues: {
      id: item?.id,
      name: item?.name ?? "",
      description: item?.description ?? "",
      price: item?.price ?? 0,
      category_id: item?.category_id ?? null,
      image_url: item?.image_url ?? null,
      is_available: item?.is_available ?? true,
      track_stock: item?.track_stock ?? false,
      stock: item?.stock ?? 0,
      daily_stock: item?.daily_stock ?? 0,
      minimum_stock: item?.minimum_stock ?? 3,
      stock_unit: item?.stock_unit ?? "porsi",
      sort_order: item?.sort_order ?? 0,
    },
  })

  function onSubmit(values: MenuInput) {
    start(async () => {
      const result = await (onSave ? onSave(values) : saveMenu(values))
      if (result.ok) {
        toast.success(result.message)
        if (!onSave) router.push("/dashboard/menu")
        router.refresh()
      } else toast.error(result.message)
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="seller-form-panel space-y-6" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="name" className="mb-2 block text-sm font-semibold">
            Nama menu
          </label>
          <input
            id="name"
            placeholder="Contoh: Nasi Campur Nusa"
            className="seller-input w-full text-sm"
            {...register("name")}
          />
          {errors.name && <p className="mt-1.5 text-xs text-red-600">{errors.name.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="description" className="mb-2 block text-sm font-semibold">
            Deskripsi
          </label>
          <textarea
            id="description"
            rows={3}
            placeholder="Bahan atau cerita singkat menu"
            className="seller-input w-full resize-none text-sm"
            {...register("description")}
          />
          {errors.description && (
            <p className="mt-1.5 text-xs text-red-600">{errors.description.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="price" className="mb-2 block text-sm font-semibold">
            Harga (Rupiah)
          </label>
          <input
            id="price"
            type="number"
            min="0"
            step="1000"
            className="seller-input w-full text-sm"
            {...register("price", { valueAsNumber: true })}
          />
          {errors.price && <p className="mt-1.5 text-xs text-red-600">{errors.price.message}</p>}
        </div>

        <div>
          <label htmlFor="category_id" className="mb-2 block text-sm font-semibold">
            Kategori
          </label>
          <select
            id="category_id"
            className="seller-input w-full text-sm"
            {...register("category_id")}
          >
            <option value="">Tanpa kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-4">
          <div className="mb-3 flex items-center justify-between gap-3"><div><p className="text-sm font-bold">Foto menu</p><p className="mt-1 text-xs text-[var(--muted)]">Tambahkan atau ganti foto menu dari perangkatmu.</p></div><span className="rounded-full bg-[var(--lime)]/30 px-2.5 py-1 text-[10px] font-bold text-[var(--green-deep)]">Opsional</span></div>
          <ImageUploader
            storeId={storeId}
            value={watch("image_url")}
            onChange={(url) => setValue("image_url", url, { shouldDirty: true })}
          />
        </div>

        <div className="sm:col-span-2 rounded-2xl bg-[var(--cream)] p-4">
          <p className="text-sm font-bold">Manajemen stok</p>
          <p className="mt-1 text-xs text-[var(--muted)]">Menu tampil tersedia jika status manual aktif dan, bila stok dilacak, stok masih lebih dari 0.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-4">
            <label className="text-xs font-semibold">Stok saat ini<input type="number" min="0" className="seller-input mt-1.5 w-full bg-white text-sm" {...register("stock", { valueAsNumber: true })} /></label>
            <label className="text-xs font-semibold">Target harian<input type="number" min="0" className="seller-input mt-1.5 w-full bg-white text-sm" {...register("daily_stock", { valueAsNumber: true })} /></label>
            <label className="text-xs font-semibold">Batas minimum<input type="number" min="0" className="seller-input mt-1.5 w-full bg-white text-sm" {...register("minimum_stock", { valueAsNumber: true })} /></label>
            <label className="text-xs font-semibold">Satuan<input className="seller-input mt-1.5 w-full bg-white text-sm" {...register("stock_unit")} /></label>
          </div>
          <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm font-semibold"><input type="checkbox" className="size-5 accent-[var(--green)]" {...register("track_stock")} /> Lacak stok menu ini</label>
        </div>

        <div>
          <label htmlFor="sort_order" className="mb-2 block text-sm font-semibold">
            Urutan tampil
          </label>
          <input
            id="sort_order"
            type="number"
            min="0"
            className="seller-input w-full text-sm"
            {...register("sort_order", { valueAsNumber: true })}
          />
        </div>

        <label className="seller-toggle-row flex cursor-pointer self-end">
          <span>
            <span className="block text-sm font-bold">Menu tersedia</span>
            <span className="mt-1 block text-xs text-[var(--muted)]">Matikan saat menu sedang habis.</span>
          </span>
          <input type="checkbox" className="size-5 accent-[var(--green)]" {...register("is_available")} />
        </label>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="seller-btn disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
        Simpan menu
      </button>
    </form>
  )
}

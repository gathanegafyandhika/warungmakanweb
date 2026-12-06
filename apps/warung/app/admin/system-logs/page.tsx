import { DashboardHeader } from "@/components/dashboard-card"
import { getAdminLogs } from "@/lib/admin-data"

export const dynamic = "force-dynamic"

function actionLabel(action: string) {
  if (action === "INSERT") return "Tambah"
  if (action === "UPDATE") return "Ubah"
  if (action === "DELETE") return "Hapus"
  return action
}

function entityLabel(entity: string) {
  return entity.replaceAll("_", " ")
}

function formatValue(value: unknown) {
  if (value === null || value === undefined) return "—"
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
}

export default async function AdminLogsPage() {
  const logs = await getAdminLogs()

  return (
    <>
      <DashboardHeader
        eyebrow="System logs"
        title="Semua perubahan tercatat."
        description="Admin dapat melihat siapa yang mengubah data warung, menu, kategori, stok, foto, dan lokasi."
        action={{ href: "/admin", label: "Kembali ke ringkasan" }}
      />
      <section className="rounded-2xl border border-[var(--line)] bg-white">
        <div className="border-b border-[var(--line)] px-5 py-4">
          <h2 className="font-bold">Riwayat perubahan</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">Data terbaru ditampilkan paling atas.</p>
        </div>
        {logs.length === 0 ? (
          <p className="p-10 text-center text-sm text-[var(--muted)]">Belum ada perubahan yang tercatat.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-[var(--line)] bg-[var(--cream)]/60 text-xs uppercase tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-5 py-3 font-bold">Waktu</th>
                  <th className="px-5 py-3 font-bold">Aktor</th>
                  <th className="px-5 py-3 font-bold">Aksi</th>
                  <th className="px-5 py-3 font-bold">Data</th>
                  <th className="px-5 py-3 font-bold">Perubahan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {logs.map((log) => (
                  <tr key={log.id} className="align-top">
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-[var(--muted)]">{new Date(log.created_at).toLocaleString("id-ID")}</td>
                    <td className="px-5 py-4"><p className="font-semibold">{log.actor_email ?? "Sistem"}</p><p className="mt-1 text-xs text-[var(--muted)]">{log.actor_role ?? "system"}</p></td>
                    <td className="px-5 py-4"><span className="rounded-full bg-[var(--lime)]/40 px-2.5 py-1 text-xs font-bold text-[var(--green-deep)]">{actionLabel(log.action)}</span></td>
                    <td className="px-5 py-4"><p className="font-semibold capitalize">{entityLabel(log.entity_type)}</p><p className="mt-1 max-w-[180px] truncate text-xs text-[var(--muted)]">{log.entity_id ?? "Tanpa ID"}</p></td>
                    <td className="max-w-[420px] px-5 py-4 text-xs text-[var(--muted)]"><p><b className="text-[var(--ink)]">Sebelum:</b> {formatValue(log.old_data)}</p><p className="mt-2"><b className="text-[var(--ink)]">Sesudah:</b> {formatValue(log.new_data)}</p></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}

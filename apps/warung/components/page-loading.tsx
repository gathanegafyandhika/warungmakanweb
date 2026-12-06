function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-xl bg-[var(--cream)] ${className}`} />
}

export function PublicLoading() {
  return (
    <main className="min-h-screen bg-[var(--paper)]" aria-busy="true" aria-label="Memuat halaman warung">
      <div className="bg-[var(--green)] px-5 py-6 text-white sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1100px] space-y-10 py-10 lg:py-16">
          <Skeleton className="h-5 w-28 bg-white/15" />
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div className="space-y-5">
              <Skeleton className="h-4 w-28 bg-white/15" />
              <Skeleton className="h-20 w-full max-w-xl bg-white/15" />
              <Skeleton className="h-5 w-80 max-w-full bg-white/15" />
              <Skeleton className="h-4 w-56 bg-white/15" />
              <div className="flex gap-3"><Skeleton className="h-12 w-32 bg-white/15" /><Skeleton className="h-12 w-32 bg-white/15" /></div>
            </div>
            <Skeleton className="mx-auto aspect-[4/3] w-full max-w-md rounded-[2rem] bg-white/10" />
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-[1100px] space-y-8 px-5 py-12 sm:px-8 lg:py-20">
        <div className="space-y-3"><Skeleton className="h-3 w-32" /><Skeleton className="h-10 w-80 max-w-full" /></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white"><Skeleton className="aspect-[4/3] rounded-none" /><div className="space-y-3 p-4"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-4 w-1/2" /></div></div>)}</div>
      </div>
    </main>
  )
}

function AppLoadingFrame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-h-[calc(100vh-7rem)]" aria-busy="true" aria-label={label}>
      {children}
    </div>
  )
}

function DashboardContentLoading({ label, rows = 4 }: { label: string; rows?: number }) {
  return (
    <AppLoadingFrame label={label}>
      <div className="space-y-7">
        <div className="space-y-3"><Skeleton className="h-3 w-24" /><Skeleton className="h-11 w-2/3 max-w-xl" /><Skeleton className="h-4 w-full max-w-2xl" /></div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: rows }).map((_, index) => <Skeleton key={index} className="h-32 rounded-2xl border border-[var(--line)] bg-white" />)}</div>
        <Skeleton className="h-72 rounded-2xl border border-[var(--line)] bg-white" />
      </div>
    </AppLoadingFrame>
  )
}

export function LoginLoading() {
  return (
    <main className="grid min-h-screen bg-[var(--paper)] lg:grid-cols-2" aria-busy="true" aria-label="Memuat halaman login">
      <div className="hidden bg-[var(--green)] p-12 text-white lg:flex lg:flex-col lg:justify-between"><Skeleton className="h-6 w-28 bg-white/15" /><Skeleton className="h-28 w-full max-w-lg bg-white/15" /></div>
      <div className="flex items-center justify-center p-6 sm:p-10"><div className="w-full max-w-md space-y-6"><Skeleton className="h-5 w-24" /><Skeleton className="h-12 w-3/4" /><Skeleton className="h-4 w-full" /><Skeleton className="h-12 w-full" /><Skeleton className="h-12 w-full" /><Skeleton className="h-12 w-full" /></div></div>
    </main>
  )
}

export function SellerLoading() {
  return <DashboardContentLoading label="Memuat dashboard penjual" />
}

export function AdminLoading() {
  return <DashboardContentLoading label="Memuat panel admin" />
}

export function AdminLogsLoading() {
  return (
    <AppLoadingFrame label="Memuat system logs">
      <div className="space-y-7"><div className="space-y-3"><Skeleton className="h-3 w-24" /><Skeleton className="h-11 w-2/3 max-w-xl" /><Skeleton className="h-4 w-full max-w-2xl" /></div><div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white"><Skeleton className="h-14 rounded-none border-b border-[var(--line)]" />{Array.from({ length: 8 }).map((_, index) => <div key={index} className="grid gap-4 border-b border-[var(--line)] p-5 last:border-0 sm:grid-cols-[1.1fr_1.2fr_.6fr_1fr_2fr]"><Skeleton className="h-4 w-28" /><Skeleton className="h-4 w-36" /><Skeleton className="h-6 w-16" /><Skeleton className="h-4 w-28" /><Skeleton className="h-4 w-full" /></div>)}</div></div>
    </AppLoadingFrame>
  )
}

import type { LucideIcon } from "lucide-react"
import { ArrowUpRight } from "lucide-react"
import Link from "next/link"

export function DashboardHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: { href: string; label: string } }) {
  return <div className="seller-page-header flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between"><div><p className="seller-eyebrow">{eyebrow}</p><h1 className="seller-page-title">{title}</h1><p className="seller-page-subtitle">{description}</p></div>{action && <Link href={action.href} className="seller-btn seller-btn-gold shrink-0">{action.label}<ArrowUpRight className="size-4" /></Link>}</div>
}

export function StatCard({ label, value, detail, icon: Icon }: { label: string; value: string | number; detail: string; icon: LucideIcon }) {
  return <div className="seller-stat"><div className="flex items-start justify-between"><p className="seller-stat-label">{label}</p><Icon className="size-5 text-[var(--orange)]" /></div><p className="seller-stat-value">{value}</p><p className="seller-stat-detail">{detail}</p></div>
}

import { NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/admin"
import { supabaseUrl } from "@/lib/supabase/config"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET
  const authorization = request.headers.get("authorization")
  if (cronSecret && authorization !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const service = createServiceRoleClient()
  if (!service || !supabaseUrl) {
    return NextResponse.json({ error: "Supabase service client belum dikonfigurasi" }, { status: 500 })
  }

  const { data, error } = await service.rpc("reset_daily_stock")
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true, changed: data ?? 0 })
}

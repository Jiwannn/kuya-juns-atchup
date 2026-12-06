import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";

// GET /api/catering/availability?date=2026-12-25  -> SELECT fn_is_catering_date_available(date)
export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date");
  if (!date) return NextResponse.json({ error: "date is required" }, { status: 400 });
  try {
    const rows = await sql`SELECT fn_is_catering_date_available(${date}::date) AS available`;
    return NextResponse.json({ date, available: rows[0].available });
  } catch {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }
}

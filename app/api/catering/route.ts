import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser, dbErrorResponse } from "@/lib/auth";

// POST -> CALL txn_submit_catering_inquiry (uses fn_is_catering_date_available inside)
export async function POST(request: Request) {
  try {
    const me = await getCurrentUser();
    const b = await request.json();
    const result = await sql`
      CALL txn_submit_catering_inquiry(
        ${me?.id ?? null}::int, ${b.name}::varchar, ${b.email}::varchar, ${b.phone}::varchar,
        ${b.event_type}::varchar, ${b.event_date}::date, ${parseInt(b.estimated_guests)}::int,
        ${b.budget_range || ""}::varchar, ${b.message || null}::text, NULL::int)`;
    return NextResponse.json({ success: true, id: result[0]?.p_inquiry_id });
  } catch (error: any) {
    console.error("txn_submit_catering_inquiry failed:", error);
    const { message, status } = dbErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}

// GET -> list for admin/staff (used by /admin/catering)
export async function GET() {
  try {
    const me = await getCurrentUser();
    if (!me?.isStaff) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const rows = await sql`SELECT * FROM catering_inquiries ORDER BY created_at DESC`;
    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch inquiries" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Admin/staff -> owner feed (user_id IS NULL).  Customer -> only their own notifications.
// age_seconds is computed by the database so the browser's timezone can never shift it.
export async function GET(request: Request) {
  try {
    const me = await getCurrentUser();
    if (!me) return NextResponse.json([]);
    const all = new URL(request.url).searchParams.get("all") === "true";
    const rows = await sql`
      SELECT n.*, EXTRACT(EPOCH FROM (now() - n.created_at))::int AS age_seconds
      FROM notifications n
      WHERE ((${me.isStaff}::boolean AND n.user_id IS NULL)
          OR (NOT ${me.isStaff}::boolean AND n.user_id = ${me.id}::int))
        AND (${all}::boolean OR n.is_read = false)
      ORDER BY n.created_at DESC LIMIT 100`;
    return NextResponse.json(rows, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 });
  }
}

// PATCH { id }  -> mark one as read      PATCH { all: true } -> mark my whole feed as read
export async function PATCH(request: Request) {
  try {
    const me = await getCurrentUser();
    if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id, all } = await request.json();
    if (all) {
      await sql`
        UPDATE notifications SET is_read = true
        WHERE is_read = false
          AND ((${me.isStaff}::boolean AND user_id IS NULL) OR user_id = ${me.id}::int)`;
    } else {
      await sql`
        UPDATE notifications SET is_read = true
        WHERE id = ${id}::int
          AND ((${me.isStaff}::boolean AND user_id IS NULL) OR user_id = ${me.id}::int)`;
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating notification:", error);
    return NextResponse.json({ error: "Failed to update notification" }, { status: 500 });
  }
}
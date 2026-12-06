import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser } from "@/lib/auth";

// Admin/staff -> owner feed (user_id IS NULL).  Customer -> only their own notifications.
export async function GET(request: Request) {
  try {
    const me = await getCurrentUser();
    if (!me) return NextResponse.json([]);
    const all = new URL(request.url).searchParams.get("all") === "true";
    const rows = await sql`
      SELECT * FROM notifications
      WHERE ((${me.isStaff}::boolean AND user_id IS NULL)
          OR (NOT ${me.isStaff}::boolean AND user_id = ${me.id}::int))
        AND (${all}::boolean OR is_read = false)
      ORDER BY created_at DESC LIMIT 100`;
    return NextResponse.json(rows);
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const me = await getCurrentUser();
    if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await request.json();
    await sql`
      UPDATE notifications SET is_read = true
      WHERE id = ${id}::int
        AND ((${me.isStaff}::boolean AND user_id IS NULL) OR user_id = ${me.id}::int)`;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating notification:", error);
    return NextResponse.json({ error: "Failed to update notification" }, { status: 500 });
  }
}

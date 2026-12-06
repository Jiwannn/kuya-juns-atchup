import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const me = await getCurrentUser();
    if (!me?.isStaff) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });

    const [orders, products, messages, catering, pending, revenue] = await Promise.all([
      sql`SELECT COUNT(*)::int AS c FROM orders`,
      sql`SELECT COUNT(*)::int AS c FROM products`,
      sql`SELECT COUNT(*)::int AS c FROM contact_messages WHERE status = 'unread'`,
      sql`SELECT COUNT(*)::int AS c FROM catering_inquiries WHERE status IN ('new','contacted')`,
      sql`SELECT COUNT(*)::int AS c FROM orders WHERE status = 'pending'`,
      sql`SELECT fn_get_daily_total(${today}::date) AS total`,
    ]);

    return NextResponse.json({
      totalOrders: orders[0].c,
      totalProducts: products[0].c,
      newMessages: messages[0].c,
      cateringInquiries: catering[0].c,
      pendingOrders: pending[0].c,
      todayRevenue: Number(revenue[0].total),
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
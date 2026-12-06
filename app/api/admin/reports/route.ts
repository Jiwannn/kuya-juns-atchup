import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser, dbErrorResponse } from "@/lib/auth";

const manilaToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });

async function load(date: string) {
  const [summary, top, history, live] = await Promise.all([
    sql`SELECT * FROM daily_sales_summary WHERE report_date = ${date}::date`,
    sql`SELECT COALESCE(p.name, '(removed product)') AS product_name, SUM(oi.quantity)::int AS quantity, SUM(oi.subtotal)::numeric AS revenue
        FROM order_items oi JOIN orders o ON o.id = oi.order_id LEFT JOIN products p ON p.id = oi.product_id
        WHERE o.status <> 'cancelled'
          AND ((o.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Manila')::date = ${date}::date
        GROUP BY p.name ORDER BY quantity DESC LIMIT 5`,
    sql`SELECT * FROM daily_sales_summary ORDER BY report_date DESC LIMIT 7`,
    sql`SELECT fn_get_daily_total(${date}::date) AS live_total`,   // FUNCTION used by the report
  ]);
  return { date, summary: summary[0] || null, topProducts: top, history, liveTotal: live[0].live_total };
}

export async function GET(request: Request) {
  try {
    const me = await getCurrentUser();
    if (!me?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const date = new URL(request.url).searchParams.get("date") || manilaToday();
    return NextResponse.json(await load(date));
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to load report" }, { status: 500 });
  }
}

// POST { date } -> CALL sp_generate_daily_sales(date)
export async function POST(request: Request) {
  try {
    const me = await getCurrentUser();
    if (!me?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const { date } = await request.json();
    await sql`CALL sp_generate_daily_sales(${date}::date)`;
    return NextResponse.json(await load(date));
  } catch (error: any) {
    const { message, status } = dbErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}

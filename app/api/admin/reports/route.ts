import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser, dbErrorResponse } from "@/lib/auth";

export const dynamic = "force-dynamic";

type ReportPeriod = "daily" | "weekly" | "monthly" | "yearly";

const manilaToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });

function normalizePeriod(raw: string | null): ReportPeriod {
  if (raw === "weekly" || raw === "monthly" || raw === "yearly") return raw;
  return "daily";
}

async function loadOverview(today: string) {
  const rows = await sql`
    SELECT
      COALESCE(SUM(total_amount) FILTER (
        WHERE d >= date_trunc('week', ${today}::date)::date
          AND d <= (date_trunc('week', ${today}::date) + interval '6 days')::date
      ), 0)::numeric AS week_sales,
      COUNT(*) FILTER (
        WHERE d >= date_trunc('week', ${today}::date)::date
          AND d <= (date_trunc('week', ${today}::date) + interval '6 days')::date
      )::int AS week_orders,
      COALESCE(SUM(total_amount) FILTER (
        WHERE date_trunc('month', d) = date_trunc('month', ${today}::date)
      ), 0)::numeric AS month_sales,
      COUNT(*) FILTER (
        WHERE date_trunc('month', d) = date_trunc('month', ${today}::date)
      )::int AS month_orders,
      COALESCE(SUM(total_amount) FILTER (
        WHERE date_trunc('year', d) = date_trunc('year', ${today}::date)
      ), 0)::numeric AS year_sales,
      COUNT(*) FILTER (
        WHERE date_trunc('year', d) = date_trunc('year', ${today}::date)
      )::int AS year_orders,
      COALESCE(SUM(total_amount), 0)::numeric AS all_sales,
      COUNT(*)::int AS all_orders
    FROM (
      SELECT total_amount, ((created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Manila')::date AS d
      FROM orders
      WHERE status <> 'cancelled'
    ) t
  `;
  const r = rows[0] || {};
  return {
    weekSales: Number(r.week_sales || 0),
    weekOrders: Number(r.week_orders || 0),
    monthSales: Number(r.month_sales || 0),
    monthOrders: Number(r.month_orders || 0),
    yearSales: Number(r.year_sales || 0),
    yearOrders: Number(r.year_orders || 0),
    allSales: Number(r.all_sales || 0),
    allOrders: Number(r.all_orders || 0),
  };
}

async function load(date: string, period: ReportPeriod = "daily") {
  const today = manilaToday();

  const [overview, history] = await Promise.all([
    loadOverview(today),
    sql`SELECT *, to_char(report_date, 'YYYY-MM-DD') AS report_date_text FROM daily_sales_summary ORDER BY report_date DESC LIMIT 7`,
  ]);

  if (period === "daily") {
    const [summary, top, live] = await Promise.all([
      sql`SELECT *, to_char(report_date, 'YYYY-MM-DD') AS report_date_text FROM daily_sales_summary WHERE report_date = ${date}::date`,
      sql`SELECT COALESCE(p.name, '(removed product)') AS product_name, SUM(oi.quantity)::int AS quantity, SUM(oi.subtotal)::numeric AS revenue
          FROM order_items oi JOIN orders o ON o.id = oi.order_id LEFT JOIN products p ON p.id = oi.product_id
          WHERE o.status <> 'cancelled'
            AND ((o.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Manila')::date = ${date}::date
          GROUP BY p.name ORDER BY quantity DESC LIMIT 5`,
      sql`SELECT fn_get_daily_total(${date}::date) AS live_total`,   // FUNCTION used by the report
    ]);
    return {
      date,
      period,
      overview,
      summary: summary[0] || null,
      topProducts: top,
      history,
      liveTotal: live[0]?.live_total ?? 0,
    };
  }

  const [orderAgg, itemAgg, top] = await Promise.all([
    sql`
      SELECT
        COUNT(*)::int AS total_orders,
        COALESCE(SUM(o.total_amount), 0)::numeric AS total_sales,
        COALESCE(AVG(o.total_amount), 0)::numeric AS avg_order_value,
        COALESCE(SUM(o.total_amount) FILTER (WHERE LOWER(o.payment_method) = 'gcash'), 0)::numeric AS gcash_sales,
        COALESCE(SUM(o.total_amount) FILTER (WHERE LOWER(o.payment_method) = 'bank'), 0)::numeric AS bank_sales,
        COALESCE(SUM(o.total_amount) FILTER (WHERE LOWER(o.payment_method) = 'cash'), 0)::numeric AS cash_sales
      FROM orders o
      WHERE o.status <> 'cancelled'
        AND (
          (${period}::text = 'weekly'  AND date_trunc('week',  ((o.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Manila')::date) = date_trunc('week',  ${date}::date))
          OR (${period}::text = 'monthly' AND date_trunc('month', ((o.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Manila')::date) = date_trunc('month', ${date}::date))
          OR (${period}::text = 'yearly'  AND date_trunc('year',  ((o.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Manila')::date) = date_trunc('year',  ${date}::date))
        )
    `,
    sql`
      SELECT COALESCE(SUM(oi.quantity), 0)::int AS total_items
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      WHERE o.status <> 'cancelled'
        AND (
          (${period}::text = 'weekly'  AND date_trunc('week',  ((o.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Manila')::date) = date_trunc('week',  ${date}::date))
          OR (${period}::text = 'monthly' AND date_trunc('month', ((o.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Manila')::date) = date_trunc('month', ${date}::date))
          OR (${period}::text = 'yearly'  AND date_trunc('year',  ((o.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Manila')::date) = date_trunc('year',  ${date}::date))
        )
    `,
    sql`
      SELECT COALESCE(p.name, '(removed product)') AS product_name,
             SUM(oi.quantity)::int AS quantity,
             SUM(oi.subtotal)::numeric AS revenue
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      LEFT JOIN products p ON p.id = oi.product_id
      WHERE o.status <> 'cancelled'
        AND (
          (${period}::text = 'weekly'  AND date_trunc('week',  ((o.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Manila')::date) = date_trunc('week',  ${date}::date))
          OR (${period}::text = 'monthly' AND date_trunc('month', ((o.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Manila')::date) = date_trunc('month', ${date}::date))
          OR (${period}::text = 'yearly'  AND date_trunc('year',  ((o.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Manila')::date) = date_trunc('year',  ${date}::date))
        )
      GROUP BY p.name
      ORDER BY quantity DESC
      LIMIT 5
    `,
  ]);

  const agg = orderAgg[0] || {};
  const totalSales = Number(agg.total_sales || 0);
  const periodSummary = {
    total_orders: Number(agg.total_orders || 0),
    total_items: Number(itemAgg[0]?.total_items || 0),
    avg_order_value: Number(agg.avg_order_value || 0),
    gcash_sales: Number(agg.gcash_sales || 0),
    bank_sales: Number(agg.bank_sales || 0),
    cash_sales: Number(agg.cash_sales || 0),
    total_sales: totalSales,
    top_product: top[0]?.product_name || null,
  };

  return {
    date,
    period,
    overview,
    summary: periodSummary,
    topProducts: top,
    history,
    liveTotal: totalSales,
  };
}

export async function GET(request: Request) {
  try {
    const me = await getCurrentUser();
    if (!me?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const params = new URL(request.url).searchParams;
    const date = params.get("date") || manilaToday();
    const period = normalizePeriod(params.get("period"));
    return NextResponse.json(await load(date, period), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to load report" }, { status: 500 });
  }
}

// POST { date } -> CALL sp_generate_daily_sales(date, generated_by)
export async function POST(request: Request) {
  try {
    const me = await getCurrentUser();
    if (!me?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const { date } = await request.json();
    await sql`CALL sp_generate_daily_sales(${date}::date, ${me.id}::int)`;
    return NextResponse.json(await load(date, "daily"), { headers: { "Cache-Control": "no-store" } });
  } catch (error: any) {
    const { message, status } = dbErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
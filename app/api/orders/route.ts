import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser, dbErrorResponse } from "@/lib/auth";

export const dynamic = "force-dynamic";

// POST /api/orders  -> CALL txn_place_order(...)   (TRANSACTION + trigger + function)
export async function POST(request: Request) {
  try {
    const me = await getCurrentUser(); // may be null (guest checkout)
    const b = await request.json();
    const items = (b.items || []).map((i: any) => ({ product_id: i.id, quantity: i.quantity }));

    if (!b.fullName || !b.address || !b.deliveryDate || !b.deliveryTime || !b.paymentMethod) {
      return NextResponse.json({ error: "Please fill in all required delivery and payment fields." }, { status: 400 });
    }
    if (items.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }
    if (b.paymentMethod === "cash") {
      try {
        const ps = await sql`SELECT cod_available FROM payment_settings ORDER BY id DESC LIMIT 1`;
        if (ps[0]?.cod_available === false) {
          return NextResponse.json({ error: "Cash on Delivery is currently disabled." }, { status: 400 });
        }
      } catch {
        // payment_settings table may not exist yet
      }
    }

    // total, unit prices and availability are decided by the DATABASE, not the browser
    const result = await sql`
      CALL txn_place_order(
        ${me?.id ?? null}::int, ${b.fullName}::varchar, ${b.phone || null}::varchar, ${b.email || null}::varchar,
        ${b.address}::text,
        ${b.deliveryDate}::date, ${b.deliveryTime}::time, ${b.specialInstructions || null}::text,
        ${b.paymentMethod}::varchar, ${JSON.stringify(items)}::jsonb, NULL::int, NULL::varchar)
    `;
    const row = result[0] || {};
    return NextResponse.json({ success: true, orderId: row.p_order_id, orderNumber: row.p_order_number });
  } catch (error: any) {
    console.error("txn_place_order failed:", error);
    const { message, status } = dbErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}

// GET /api/orders?status=pending  -> admins/staff see all; customers see only their own
export async function GET(request: Request) {
  try {
    const me = await getCurrentUser();
    if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const status = new URL(request.url).searchParams.get("status");

    const rows = await sql`
      SELECT o.*, COALESCE(o.contact_name, u.name, 'Guest') AS customer_name, COALESCE(o.contact_email, u.email) AS customer_email,
             COALESCE((SELECT json_agg(json_build_object(
                 'id', oi.id, 'product_name', COALESCE(p.name, '(removed product)'),
                 'quantity', oi.quantity, 'price', oi.price, 'subtotal', oi.subtotal))
               FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id
               WHERE oi.order_id = o.id), '[]'::json) AS items
      FROM orders o LEFT JOIN users u ON u.id = o.user_id
      WHERE (${status}::text IS NULL OR o.status = ${status}::text)
        AND (${me.isStaff}::boolean OR o.user_id = ${me.id}::int)
      ORDER BY o.created_at DESC
    `;
    return NextResponse.json(rows, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

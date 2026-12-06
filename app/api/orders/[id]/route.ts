import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser, dbErrorResponse } from "@/lib/auth";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const me = await getCurrentUser();
    if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const order = await sql`
      SELECT o.*,
             COALESCE(o.contact_name, u.name, 'Guest')  AS customer_name,
             COALESCE(o.contact_email, u.email)         AS customer_email,
             o.contact_phone                            AS customer_phone,
             to_char((o.created_at AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Manila', 'Mon DD, YYYY HH12:MI AM') AS placed_at,
             to_char(o.delivery_date, 'Mon DD, YYYY')   AS delivery_date_text,
             to_char(o.delivery_time, 'HH12:MI AM')     AS delivery_time_text
      FROM orders o LEFT JOIN users u ON o.user_id = u.id WHERE o.id = ${params.id}::int
    `;
    if (order.length === 0) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    if (!me.isStaff && order[0].user_id !== me.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const items = await sql`
      SELECT oi.*, COALESCE(p.name, '(removed product)') AS product_name
      FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ${params.id}::int
    `;
    return NextResponse.json({ ...order[0], items, viewer_is_staff: me.isStaff });
  } catch (error) {
    console.error("Error fetching order:", error);
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}

// PATCH { status }          -> CALL txn_update_order_status   (staff OR admin)
// PATCH { payment_status }  -> UPDATE (trigger enforces rule)  (ADMIN ONLY)
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const me = await getCurrentUser();
    if (!me?.isStaff) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { status, payment_status } = await request.json();

    if (status) {
      await sql`CALL txn_update_order_status(${params.id}::int, ${status}::varchar)`;
    }

    if (payment_status) {
      // Only admin can verify/mark payments — staff can update order workflow, not money
      if (!me.isAdmin) {
        return NextResponse.json(
          { error: "Only an administrator can change payment status" },
          { status: 403 }
        );
      }
      await sql`UPDATE orders SET payment_status = ${payment_status}::varchar WHERE id = ${params.id}::int`;
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error updating order:", error);
    const { message, status } = dbErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser, dbErrorResponse } from "@/lib/auth";

// POST /api/orders/:id/cancel  -> CALL sp_cancel_order  (which CALLs txn_update_order_status)
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  try {
    const me = await getCurrentUser();
    if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    await sql`CALL sp_cancel_order(${params.id}::int, ${me.id}::int, ${me.isStaff}::boolean)`;
    return NextResponse.json({ success: true });
  } catch (error: any) {
    const { message, status } = dbErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}

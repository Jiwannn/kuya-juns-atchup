import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser, dbErrorResponse } from "@/lib/auth";

// PATCH { is_approved: true }  -> CALL sp_moderate_review(id, true, admin_id)
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const me = await getCurrentUser();
    if (!me?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { is_approved } = await request.json();
    if (typeof is_approved !== "boolean") {
      return NextResponse.json({ error: "is_approved must be boolean" }, { status: 400 });
    }

    await sql`CALL sp_moderate_review(${params.id}::int, ${is_approved}::boolean, ${me.id}::int)`;
    return NextResponse.json({ success: true });
  } catch (error: any) {
    const { message, status } = dbErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}

// DELETE (Reject button) -> CALL sp_moderate_review(id, false, admin_id)
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const me = await getCurrentUser();
    if (!me?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    await sql`CALL sp_moderate_review(${params.id}::int, FALSE, ${me.id}::int)`;
    return NextResponse.json({ success: true });
  } catch (error: any) {
    const { message, status } = dbErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
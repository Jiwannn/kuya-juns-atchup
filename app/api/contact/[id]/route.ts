import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const me = await getCurrentUser();
    if (!me?.isStaff) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const { status } = await request.json();
    if (!["unread", "read", "replied"].includes(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    await sql`UPDATE contact_messages SET status = ${status}::varchar WHERE id = ${params.id}::int`;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating message:", error);
    return NextResponse.json({ error: "Failed to update message" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const me = await getCurrentUser();
    if (!me?.isStaff) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    await sql`DELETE FROM contact_messages WHERE id = ${params.id}::int`;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting message:", error);
    return NextResponse.json({ error: "Failed to delete message" }, { status: 500 });
  }
}

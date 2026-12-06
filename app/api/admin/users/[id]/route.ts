import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const me = await getCurrentUser();
    
    // CRITICAL: Only Admin/Owner can change roles. Staff gets a 403 Forbidden.
    if (!me?.isAdmin) {
      return NextResponse.json(
        { error: "Forbidden: Only administrators can change user roles." },
        { status: 403 }
      );
    }

    const { role } = await request.json();
    const userId = params.id;

    // Validate role
    if (!role || !['admin', 'staff', 'customer'].includes(role)) {
      return NextResponse.json(
        { error: "Invalid role" },
        { status: 400 }
      );
    }

    // Update the user role
    const result = await sql`
      UPDATE users 
      SET role = ${role}, updated_at = NOW()
      WHERE id = ${userId}
      RETURNING id, email, role
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: `User role updated to ${role}`,
      user: result[0]
    });
    
  } catch (error) {
    console.error("❌ Error updating user:", error);
    return NextResponse.json(
      { error: "Failed to update user role" },
      { status: 500 }
    );
  }
}
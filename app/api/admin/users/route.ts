import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const me = await getCurrentUser();
    if (!me?.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10")));
    const search = (searchParams.get("search") || "").trim();
    const like = `%${search}%`;
    const offset = (page - 1) * limit;

    const countResult = await sql`
      SELECT COUNT(*)::int AS total
      FROM users
      WHERE (${search}::text = '' OR name ILIKE ${like} OR email ILIKE ${like})
    `;
    const total = Number(countResult[0]?.total || 0);

    const users = await sql`
      SELECT
        id,
        name,
        email,
        role,
        provider,
        created_at
      FROM users
      WHERE (${search}::text = '' OR name ILIKE ${like} OR email ILIKE ${like})
      ORDER BY created_at DESC
      LIMIT ${limit}::int
      OFFSET ${offset}::int
    `;

    return NextResponse.json(
      {
        users,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        currentPage: page,
        total,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

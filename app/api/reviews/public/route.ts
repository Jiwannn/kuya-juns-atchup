
import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db/neon";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;

    const requestedLimit = parseInt(
      searchParams.get("limit") || "6",
      10
    );

    const limit = Number.isFinite(requestedLimit)
      ? Math.min(Math.max(requestedLimit, 1), 20)
      : 6;

    const reviews = await sql`
      SELECT
        r.id,
        r.rating,
        COALESCE(r.review, '') AS review,
        r.created_at,
        COALESCE(u.name, 'Anonymous') AS user_name,
        COALESCE(p.name, 'Unknown Product') AS product_name,
        p.id AS product_id
      FROM reviews r
      LEFT JOIN users u ON u.id = r.user_id
      LEFT JOIN products p ON p.id = r.product_id
      WHERE r.is_approved = TRUE
      ORDER BY r.created_at DESC
      LIMIT ${limit}
    `;

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("❌ Error fetching public reviews:", error);

    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

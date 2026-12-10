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
    const status = searchParams.get("status");

    console.log("📡 Fetching reviews with status:", status);

    const reviews = await sql`
      SELECT
        r.id,
        r.rating,
        r.review,
        r.is_approved,
        r.created_at,
        COALESCE(u.name, 'Anonymous')      AS user_name,
        COALESCE(p.name, 'Unknown Product') AS product_name
      FROM reviews r
      LEFT JOIN users u    ON u.id = r.user_id
      LEFT JOIN products p ON p.id = r.product_id
      ORDER BY r.created_at DESC
    `;

    console.log(`✅ Found ${reviews.length} reviews`);

    let filteredReviews = reviews;
    if (status === "pending") {
      filteredReviews = reviews.filter((r: any) => !r.is_approved);
    } else if (status === "approved") {
      filteredReviews = reviews.filter((r: any) => r.is_approved);
    }

    return NextResponse.json({ reviews: filteredReviews });
  } catch (error) {
    console.error("❌ Error fetching reviews:", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews", details: String(error) },
      { status: 500 }
    );
  }
}
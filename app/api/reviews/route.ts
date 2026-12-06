import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser } from "@/lib/auth";

// POST: Submit a review (goes to moderation queue)
export async function POST(req: Request) {
  try {
    const me = await getCurrentUser();
    if (!me?.id) {
      return NextResponse.json({ error: "You must be signed in to review" }, { status: 401 });
    }

    const body = await req.json();
    const productId = Number(body.product_id);
    const orderId = body.order_id != null ? Number(body.order_id) : null;
    const rating = Number(body.rating);
    const reviewText = (body.review ?? "").toString().trim();

    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ error: "Invalid product" }, { status: 400 });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be 1–5" }, { status: 400 });
    }
    if (reviewText.length > 1000) {
      return NextResponse.json({ error: "Review too long (max 1000 chars)" }, { status: 400 });
    }

    // user_id comes from the session — never from the client
    await sql`
      INSERT INTO reviews (user_id, product_id, order_id, rating, review, is_approved)
      VALUES (${me.id}, ${productId}, ${orderId}, ${rating}, ${reviewText}, FALSE)
    `;

    return NextResponse.json({ success: true, message: "Pending admin approval" });
  } catch (error: any) {
    if (error?.code === "23505") {
      return NextResponse.json(
        { error: "You have already reviewed this product." },
        { status: 400 }
      );
    }
    console.error("❌ Error submitting review:", error);
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}

// GET: Fetch approved reviews, optionally filtered by ?product_id=
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("product_id");

    const reviews = productId
      ? await sql`
          SELECT r.id, r.rating, COALESCE(r.review,'') AS review, r.created_at,
                 COALESCE(u.name,'Anonymous') AS user_name
          FROM reviews r
          LEFT JOIN users u ON u.id = r.user_id
          WHERE r.is_approved = TRUE AND r.product_id = ${parseInt(productId,10)}
          ORDER BY r.created_at DESC
        `
      : await sql`
          SELECT r.id, r.rating, COALESCE(r.review,'') AS review, r.created_at,
                 COALESCE(u.name,'Anonymous') AS user_name
          FROM reviews r
          LEFT JOIN users u ON u.id = r.user_id
          WHERE r.is_approved = TRUE
          ORDER BY r.created_at DESC
        `;

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("❌ Error fetching reviews:", error);
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}
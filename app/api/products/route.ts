import { sql } from "@vercel/postgres";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const products = await sql`
      SELECT * FROM products ORDER BY category, name
    `;
    return NextResponse.json(products.rows);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const me = await getCurrentUser();
    if (!me?.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { name, description, price, category, image_url, is_available } = body;

    if (!name || !(Number(price) > 0) || !category) {
      return NextResponse.json({ error: "Name, positive price, and category are required" }, { status: 400 });
    }

    const result = await sql`
      INSERT INTO products (name, description, price, category, image_url, is_available)
      VALUES (${name}, ${description}, ${price}, ${category}, ${image_url}, ${is_available})
      RETURNING *
    `;

    return NextResponse.json(result.rows[0]);
  } catch (error: any) {
    console.error("Error creating product:", error);
    if (error?.code === "23505") {
      return NextResponse.json({ error: "A product with that name already exists." }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}

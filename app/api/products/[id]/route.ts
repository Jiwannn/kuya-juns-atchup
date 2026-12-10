import { sql } from "@vercel/postgres";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const product = await sql`
      SELECT * FROM products WHERE id = ${params.id}
    `;

    if (product.rows.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(product.rows[0]);
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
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
      UPDATE products 
      SET name = ${name},
          description = ${description},
          price = ${price},
          category = ${category},
          image_url = ${image_url},
          is_available = ${is_available}
      WHERE id = ${params.id}
      RETURNING *
    `;

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(result.rows[0]);
  } catch (error: any) {
    console.error("Error updating product:", error);
    if (error?.code === "23505") {
      return NextResponse.json({ error: "A product with that name already exists." }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const me = await getCurrentUser();
    if (!me?.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await sql`
      DELETE FROM products WHERE id = ${params.id}
    `;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting product:", error);
    if (error?.code === "23503") {
      return NextResponse.json(
        { error: "Cannot delete a product that already has orders or reviews. Mark it unavailable instead." },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const me = await getCurrentUser();
    if (!me?.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { is_available } = body;

    await sql`
      UPDATE products 
      SET is_available = ${is_available}
      WHERE id = ${params.id}
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating product availability:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import sql, { rawSql } from "@/lib/db/neon";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const rows = await sql`
      SELECT * FROM products WHERE id = ${params.id}
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(rows[0]);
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

    // transaction-local set_config so trgf_products_audit records the actor
    const results = await rawSql.transaction([
      rawSql`SELECT set_config('app.user_id', ${String(me.id)}, true)`,
      rawSql`
        UPDATE products
        SET name = ${name},
            description = ${description},
            price = ${price},
            category = ${category},
            image_url = ${image_url},
            is_available = ${is_available}
        WHERE id = ${params.id}
        RETURNING *
      `,
    ]);

    const updated = results[1]?.[0];
    if (!updated) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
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

    await rawSql.transaction([
      rawSql`SELECT set_config('app.user_id', ${String(me.id)}, true)`,
      rawSql`DELETE FROM products WHERE id = ${params.id}`,
    ]);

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

    await rawSql.transaction([
      rawSql`SELECT set_config('app.user_id', ${String(me.id)}, true)`,
      rawSql`
        UPDATE products
        SET is_available = ${is_available}
        WHERE id = ${params.id}
      `,
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating product availability:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}
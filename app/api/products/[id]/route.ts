
import { NextResponse } from "next/server";
import sql, { rawSql } from "@/lib/db/neon";
import { getCurrentUser, dbErrorResponse } from "@/lib/auth";

type RouteContext = {
  params: {
    id: string;
  };
};

function validId(id: string) {
  const parsed = Number(id);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

async function requireAdmin() {
  const me = await getCurrentUser();

  if (!me?.isAdmin) {
    return {
      me: null,
      response: NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      ),
    };
  }

  if (!Number.isInteger(me.id)) {
    return {
      me: null,
      response: NextResponse.json(
        {
          error:
            "Your session is missing a valid user ID. Sign out and sign in again.",
        },
        { status: 401 }
      ),
    };
  }

  return { me, response: null };
}

// GET /api/products/[id]
export async function GET(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const id = validId(params.id);

    if (!id) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
      );
    }

    const rows = await sql`
      SELECT *
      FROM products
      WHERE id = ${id}::int
      LIMIT 1
    `;

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0], {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error: any) {
    console.error("Error fetching product:", error);

    const { message, status } = dbErrorResponse(error);

    return NextResponse.json(
      { error: message },
      { status }
    );
  }
}

// PUT /api/products/[id]
// Updates all product details and availability.
export async function PUT(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { me, response } = await requireAdmin();

    if (response) return response;

    const id = validId(params.id);

    if (!id) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const name = String(body.name || "").trim();
    const description = String(body.description || "").trim();
    const price = Number(body.price);
    const category = String(body.category || "").trim();
    const image_url = String(body.image_url || "");
    const is_available = body.is_available;

    if (
      !name ||
      !category ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "Name, category, and a valid price greater than zero are required.",
        },
        { status: 400 }
      );
    }

    if (typeof is_available !== "boolean") {
      return NextResponse.json(
        { error: "is_available must be a boolean" },
        { status: 400 }
      );
    }

    const results = await rawSql.transaction([
      rawSql`
        SELECT set_config(
          'app.user_id',
          ${String(me!.id)},
          true
        )
      `,
      rawSql`
        UPDATE products
        SET
          name = ${name},
          description = ${description},
          price = ${price},
          category = ${category},
          image_url = ${image_url},
          is_available = ${is_available}
        WHERE id = ${id}::int
        RETURNING *
      `,
    ]);

    const updated = results[1]?.[0];

    if (!updated) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Product updated successfully",
      product: updated,
    });
  } catch (error: any) {
    console.error("Error updating product:", error);

    const { message, status } = dbErrorResponse(error);

    return NextResponse.json(
      { error: message },
      { status }
    );
  }
}

// PATCH /api/products/[id]
// Updates product availability.
export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { me, response } = await requireAdmin();

    if (response) return response;

    const id = validId(params.id);

    if (!id) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const is_available = body.is_available;

    if (typeof is_available !== "boolean") {
      return NextResponse.json(
        { error: "is_available must be a boolean" },
        { status: 400 }
      );
    }

    const results = await rawSql.transaction([
      rawSql`
        SELECT set_config(
          'app.user_id',
          ${String(me!.id)},
          true
        )
      `,
      rawSql`
        UPDATE products
        SET is_available = ${is_available}
        WHERE id = ${id}::int
        RETURNING *
      `,
    ]);

    const updated = results[1]?.[0];

    if (!updated) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product: updated,
    });
  } catch (error: any) {
    console.error("Error updating product availability:", error);

    const { message, status } = dbErrorResponse(error);

    return NextResponse.json(
      { error: message },
      { status }
    );
  }
}

// DELETE /api/products/[id]
export async function DELETE(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const { me, response } = await requireAdmin();

    if (response) return response;

    const id = validId(params.id);

    if (!id) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
      );
    }

    const results = await rawSql.transaction([
      rawSql`
        SELECT set_config(
          'app.user_id',
          ${String(me!.id)},
          true
        )
      `,
      rawSql`
        DELETE FROM products
        WHERE id = ${id}::int
        RETURNING id
      `,
    ]);

    const deleted = results[1]?.[0];

    if (!deleted) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error: any) {
    console.error("Error deleting product:", error);

    const { message, status } = dbErrorResponse(error);

    return NextResponse.json(
      { error: message },
      { status }
    );
  }
}

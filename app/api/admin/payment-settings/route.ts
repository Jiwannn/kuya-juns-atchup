import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Public: checkout shows the GCash / bank details to customers
export async function GET() {
  try {
    // Check if settings table exists
    const tableCheck = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_name = 'payment_settings'
      ) AS exists
    `;

    // If table doesn't exist, create it with default values
    if (!tableCheck[0]?.exists) {
      await sql`
        CREATE TABLE payment_settings (
          id SERIAL PRIMARY KEY,
          gcash_number VARCHAR(50) DEFAULT '0938 585 9744',
          gcash_name VARCHAR(100) DEFAULT 'Febie M.',
          bank_name VARCHAR(100) DEFAULT 'BDO',
          bank_account_name VARCHAR(200) DEFAULT 'Kuya Jun''s Atchup Sabaw',
          bank_account_number VARCHAR(50) DEFAULT '1234-5678-9012',
          bank_account_type VARCHAR(50) DEFAULT 'Savings',
          cod_available BOOLEAN DEFAULT true,
          updated_by INT REFERENCES users(id) ON DELETE SET NULL,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;

      // Insert default settings
      await sql`
        INSERT INTO payment_settings (
          gcash_number, gcash_name, bank_name,
          bank_account_name, bank_account_number,
          bank_account_type, cod_available
        ) VALUES (
          '0938 585 9744', 'Febie M.', 'BDO',
          'Kuya Jun''s Atchup Sabaw', '1234-5678-9012',
          'Savings', true
        )
      `;
    }

    // Get settings
    const rows = await sql`
      SELECT id, gcash_number, gcash_name, bank_name, bank_account_name,
             bank_account_number, bank_account_type, cod_available, updated_by, updated_at
      FROM payment_settings ORDER BY id DESC LIMIT 1
    `;

    return NextResponse.json(rows[0] || {}, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Error fetching payment settings:", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

// Admin only: saves the values and records who saved them (payment_settings.updated_by -> users.id)
export async function POST(request: Request) {
  try {
    const me = await getCurrentUser();
    if (!me?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const b = await request.json();

    const existing = await sql`SELECT id FROM payment_settings ORDER BY id DESC LIMIT 1`;

    if (existing.length > 0) {
      await sql`
        UPDATE payment_settings SET
          gcash_number = ${b.gcash_number}::varchar, gcash_name = ${b.gcash_name}::varchar,
          bank_name = ${b.bank_name}::varchar, bank_account_name = ${b.bank_account_name}::varchar,
          bank_account_number = ${b.bank_account_number}::varchar, bank_account_type = ${b.bank_account_type}::varchar,
          cod_available = ${!!b.cod_available}::boolean,
          updated_by = ${me.id}::int, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${existing[0].id}::int`;
    } else {
      await sql`
        INSERT INTO payment_settings (gcash_number, gcash_name, bank_name, bank_account_name,
                                      bank_account_number, bank_account_type, cod_available, updated_by)
        VALUES (${b.gcash_number}::varchar, ${b.gcash_name}::varchar, ${b.bank_name}::varchar, ${b.bank_account_name}::varchar,
                ${b.bank_account_number}::varchar, ${b.bank_account_type}::varchar, ${!!b.cod_available}::boolean, ${me.id}::int)`;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating payment settings:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
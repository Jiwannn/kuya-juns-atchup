import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Public: the home page and footer read these values
export async function GET() {
  try {
    // Check if settings table exists
    const tableCheck = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_name = 'contact_settings'
      ) as exists
    `;

    // If table doesn't exist, create it with default values
    if (!tableCheck[0]?.exists) {
      await sql`
        CREATE TABLE contact_settings (
          id SERIAL PRIMARY KEY,
          phone VARCHAR(50) DEFAULT '0938 585 9744',
          email VARCHAR(100) DEFAULT 'febiemosura983@gmail.com',
          address TEXT DEFAULT 'Available on FoodPanda & GrabFood',
          business_hours VARCHAR(100) DEFAULT 'Monday - Sunday, 9:00 AM - 9:00 PM',
          facebook VARCHAR(255) DEFAULT '#',
          instagram VARCHAR(255) DEFAULT '#',
          twitter VARCHAR(255) DEFAULT '#',
          updated_by INT REFERENCES users(id),
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;

      // Insert default settings
      await sql`
        INSERT INTO contact_settings (phone, email, address, business_hours, facebook, instagram, twitter)
        VALUES (
          '0938 585 9744',
          'febiemosura983@gmail.com',
          'Available on FoodPanda & GrabFood',
          'Monday - Sunday, 9:00 AM - 9:00 PM',
          '#',
          '#',
          '#'
        )
      `;
    }

    // Get settings
    const rows = await sql`
      SELECT id, phone, email, address, business_hours, facebook, instagram, twitter, updated_by, updated_at
      FROM contact_settings ORDER BY id DESC LIMIT 1
    `;

    return NextResponse.json(rows[0] || {}, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Error fetching contact settings:", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

// Admin only: saves the values and records who saved them (contact_settings.updated_by -> users.id)
export async function POST(request: Request) {
  try {
    const me = await getCurrentUser();
    if (!me?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const b = await request.json();

    const existing = await sql`SELECT id FROM contact_settings ORDER BY id DESC LIMIT 1`;

    if (existing.length > 0) {
      await sql`
        UPDATE contact_settings SET
          phone = ${b.phone}::varchar, email = ${b.email}::varchar, address = ${b.address}::text,
          business_hours = ${b.business_hours}::varchar, facebook = ${b.facebook}::varchar,
          instagram = ${b.instagram}::varchar, twitter = ${b.twitter}::varchar,
          updated_by = ${me.id}::int, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${existing[0].id}::int`;
    } else {
      await sql`
        INSERT INTO contact_settings (phone, email, address, business_hours, facebook, instagram, twitter, updated_by)
        VALUES (${b.phone}::varchar, ${b.email}::varchar, ${b.address}::text, ${b.business_hours}::varchar,
                ${b.facebook}::varchar, ${b.instagram}::varchar, ${b.twitter}::varchar, ${me.id}::int)`;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating contact settings:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
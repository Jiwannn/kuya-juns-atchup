
import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Users table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id serial PRIMARY KEY,
        email varchar(255) NOT NULL UNIQUE,
        name varchar(255),
        password varchar(255),
        provider varchar(50),
        role varchar(50) DEFAULT 'customer',
        created_at timestamp DEFAULT CURRENT_TIMESTAMP,
        updated_at timestamp DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Products table
    await sql`
      CREATE TABLE IF NOT EXISTS products (
        id serial PRIMARY KEY,
        name varchar(255) NOT NULL,
        description text,
        price numeric(10, 2) NOT NULL,
        category varchar(100),
        image_url text,
        is_available boolean DEFAULT true,
        created_at timestamp DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Orders table
    await sql`
      CREATE TABLE IF NOT EXISTS orders (
        id serial PRIMARY KEY,
        user_id integer REFERENCES users(id) ON DELETE SET NULL,
        order_number varchar(50) NOT NULL UNIQUE,
        total_amount numeric(10, 2) NOT NULL,
        status varchar(50) DEFAULT 'pending',
        payment_method varchar(50),
        payment_status varchar(50) DEFAULT 'pending',
        delivery_address text,
        delivery_date date,
        delivery_time time,
        special_instructions text,
        created_at timestamp DEFAULT CURRENT_TIMESTAMP,
        updated_at timestamp DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Order items table
    await sql`
      CREATE TABLE IF NOT EXISTS order_items (
        id serial PRIMARY KEY,
        order_id integer REFERENCES orders(id) ON DELETE CASCADE,
        product_id integer REFERENCES products(id) ON DELETE SET NULL,
        quantity integer NOT NULL,
        price numeric(10, 2) NOT NULL,
        subtotal numeric(10, 2) NOT NULL
      )
    `;

    // Notifications table
    await sql`
      CREATE TABLE IF NOT EXISTS notifications (
        id serial PRIMARY KEY,
        user_id integer REFERENCES users(id) ON DELETE CASCADE,
        type varchar(50) NOT NULL,
        title varchar(255) NOT NULL,
        message text,
        is_read boolean DEFAULT false,
        reference_id integer REFERENCES orders(id) ON DELETE SET NULL,
        created_at timestamp DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Catering inquiries table
    await sql`
      CREATE TABLE IF NOT EXISTS catering_inquiries (
        id serial PRIMARY KEY,
        name varchar(255) NOT NULL,
        email varchar(255) NOT NULL,
        phone varchar(50),
        event_type varchar(100),
        event_date date,
        estimated_guests integer,
        budget_range varchar(100),
        message text,
        status varchar(50) DEFAULT 'new',
        created_at timestamp DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Contact messages table
    await sql`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id serial PRIMARY KEY,
        name varchar(255) NOT NULL,
        email varchar(255) NOT NULL,
        phone varchar(50),
        subject varchar(255),
        message text NOT NULL,
        status varchar(50) DEFAULT 'unread',
        created_at timestamp DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Insert sample products without duplicating existing products
    await sql`
      INSERT INTO products (name, description, price, category)
      VALUES
        (
          'Atchup Sabaw Special',
          'Our signature dish - rich tomato-based soup with tender meat',
          85.00,
          'Main Dishes'
        ),
        (
          'Pork Adobo',
          'Classic Filipino adobo with soy sauce, vinegar, and garlic',
          75.00,
          'Main Dishes'
        ),
        (
          'Chicken Inasal',
          'Grilled chicken marinated in calamansi and spices',
          90.00,
          'Main Dishes'
        ),
        (
          'Lumpiang Shanghai',
          'Crispy spring rolls with seasoned ground pork',
          65.00,
          'Appetizers'
        ),
        (
          'Halo-Halo',
          'Traditional shaved ice dessert',
          55.00,
          'Desserts'
        ),
        (
          'Steamed Rice',
          'Plain white rice',
          15.00,
          'Sides'
        )
      ON CONFLICT (name) DO NOTHING
    `;

    return NextResponse.json({
      success: true,
      message: "Database tables checked and sample products added without duplicates.",
    });

  } catch (error) {
    console.error("Setup error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to setup database",
        details:
          error instanceof Error ? error.message : "Unknown database error",
      },
      { status: 500 }
    );
  }
}

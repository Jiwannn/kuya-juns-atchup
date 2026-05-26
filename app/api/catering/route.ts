import { sql } from "@vercel/postgres";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    const body = await request.json();
    const { name, email, phone, event_type, event_date, estimated_guests, budget_range, message } = body;
    const userId = session?.user?.id || null;

    const result = await sql`
      INSERT INTO catering_inquiries (name, email, phone, event_type, event_date, estimated_guests, budget_range, message, user_id)
      VALUES (${name}, ${email}, ${phone}, ${event_type}, ${event_date}, ${estimated_guests}, ${budget_range}, ${message}, ${userId})
      RETURNING id
    `;

    await sql`
      INSERT INTO notifications (type, title, message, reference_id, user_id)
      VALUES ('catering', 'New Catering Inquiry', ${`From: ${name} - ${event_type} for ${estimated_guests} guests`}, ${result.rows[0].id}, ${userId})
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error saving catering inquiry:", error);
    return NextResponse.json({ error: "Failed to submit inquiry" }, { status: 500 });
  }
}
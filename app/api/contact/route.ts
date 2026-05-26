import { sql } from "@vercel/postgres";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    const body = await request.json();
    const { name, email, phone, subject, message } = body;
    const userId = session?.user?.id || null;

    const result = await sql`
      INSERT INTO contact_messages (name, email, phone, subject, message, user_id)
      VALUES (${name}, ${email}, ${phone}, ${subject}, ${message}, ${userId})
      RETURNING id
    `;

    await sql`
      INSERT INTO notifications (type, title, message, reference_id, user_id)
      VALUES ('contact', 'New Contact Message', ${`From: ${name} - ${subject}`}, ${result.rows[0].id}, ${userId})
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error saving contact message:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
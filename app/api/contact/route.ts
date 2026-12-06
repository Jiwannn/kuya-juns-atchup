import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";
import { getCurrentUser } from "@/lib/auth";

// Customer/visitor sends a message
export async function POST(request: Request) {
  try {
    const me = await getCurrentUser();
    const { name, email, phone, subject, message } = await request.json();
    if (!name || !email || !subject || !message) return NextResponse.json({ error: "Please fill in all required fields" }, { status: 400 });

    const rows = await sql`
      INSERT INTO contact_messages (user_id, name, email, phone, subject, message)
      VALUES (${me?.id ?? null}::int, ${name}::varchar, ${email}::varchar, ${phone || null}::varchar, ${subject}::varchar, ${message}::text)
      RETURNING id`;
    // admin feed = user_id NULL
    await sql`INSERT INTO notifications (type, title, message, reference_id)
              VALUES ('contact', 'New Contact Message', ${`From: ${name} - ${subject}`}::text, ${rows[0].id}::int)`;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error saving contact message:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}

// Admin/staff inbox: ?page=1&limit=10&status=all|unread|read|replied&search=text
export async function GET(request: Request) {
  try {
    const me = await getCurrentUser();
    if (!me?.isStaff) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const p = new URL(request.url).searchParams;
    const page = Math.max(1, parseInt(p.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(p.get("limit") || "10")));
    const status = p.get("status") || "all";
    const search = (p.get("search") || "").trim();
    const like = `%${search}%`;

    const messages = await sql`
      SELECT * FROM contact_messages
      WHERE (${status}::text = 'all' OR status = ${status}::text)
        AND (${search}::text = '' OR name ILIKE ${like} OR email ILIKE ${like} OR subject ILIKE ${like})
      ORDER BY created_at DESC LIMIT ${limit}::int OFFSET ${(page - 1) * limit}::int`;
    const count = await sql`
      SELECT COUNT(*)::int AS c FROM contact_messages
      WHERE (${status}::text = 'all' OR status = ${status}::text)
        AND (${search}::text = '' OR name ILIKE ${like} OR email ILIKE ${like} OR subject ILIKE ${like})`;
    return NextResponse.json({ messages, totalPages: Math.max(1, Math.ceil(count[0].c / limit)), currentPage: page });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

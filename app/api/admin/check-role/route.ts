import { NextResponse } from "next/server";
import sql from "@/lib/db/neon";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    if (!email) return NextResponse.json({ role: null });

    const result = await sql`SELECT role FROM users WHERE email = ${email}`;
    
    if (result.length > 0) {
      return NextResponse.json({ role: result[0].role });
    }
    
    return NextResponse.json({ role: null });
  } catch (error) {
    return NextResponse.json({ role: null });
  }
}
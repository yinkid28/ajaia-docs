import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { SESSION_COOKIE } from "@/lib/session";

// Mocked sign-in: choose one of the seeded users.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const userId = body && typeof body.userId === "string" ? body.userId : "";
  const rows = await query<{ id: string }>("SELECT id FROM users WHERE id = $1", [userId]);
  if (!rows[0]) return NextResponse.json({ error: "Unknown user." }, { status: 400 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, rows[0].id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}

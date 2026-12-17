import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { checkCredentials, makeToken, adminConfigured } from "@/lib/admin-auth";
export async function POST(req: Request) {
  const { email, password } = await req.json().catch(() => ({}));
  if (!checkCredentials(String(email || ""), String(password || "")))
    return NextResponse.json({ ok: false, message: "ইমেইল বা পাসওয়ার্ড মেলেনি" }, { status: 401 });
  (await cookies()).set("hs-admin", makeToken(String(email)), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 12 * 3600, secure: process.env.NODE_ENV === "production" });
  return NextResponse.json({ ok: true, demo: !adminConfigured() });
}
export async function DELETE() {
  (await cookies()).delete("hs-admin");
  return NextResponse.json({ ok: true });
}

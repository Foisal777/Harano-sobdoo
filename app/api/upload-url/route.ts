import { NextResponse } from "next/server";
// Cloudflare R2 presigned upload: wired via env, graceful demo fallback.
// Production: sign PUT URL server-side with R2 keys (see README §Cloudflare).
export async function POST(req: Request) {
  const { filename, contentType } = await req.json().catch(() => ({}));
  const configured = Boolean(process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY && process.env.R2_BUCKET);
  if (!configured)
    return NextResponse.json({ ok: false, demo: true, message: "R2 সংযুক্ত নয় — ডেমো মোডে অডিও সরাসরি /api/recordings-এ যাবে।" });
  if (!filename || !String(contentType || "").startsWith("audio/"))
    return NextResponse.json({ ok: false, message: "শুধু অডিও ফাইল চলবে" }, { status: 400 });
  return NextResponse.json({ ok: false, message: "R2 presign সার্ভার কনফিগারেশন বাকি — README দেখুন।" }, { status: 501 });
}

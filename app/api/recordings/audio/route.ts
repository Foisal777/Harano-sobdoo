import { NextResponse } from "next/server";
import { demoStore } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/recordings/audio?id=… — ডেমো মোডে সংরক্ষিত অডিও বাজায়।
 * অনুমোদনের পর কণ্ঠ যেন ওয়েবসাইটে সত্যিই শোনা যায় — audioUrl হিসেবে
 * এই endpoint ব্যবহার হয় (R2/Supabase থাকলে সরাসরি storage URLই যায়)।
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "";
  const rec = demoStore.recordings.find((r) => r.id === id && r.audioData);

  if (!rec || !rec.audioData) {
    return NextResponse.json({ ok: false, message: "অডিও পাওয়া যায়নি" }, { status: 404 });
  }

  try {
    const buf = Buffer.from(rec.audioData, "base64");
    return new Response(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type": rec.audioType || "audio/webm",
        "Content-Length": String(buf.length),
        "Cache-Control": "public, max-age=86400, immutable",
        "Accept-Ranges": "bytes",
      },
    });
  } catch (e) {
    console.error("[audio] decode failed:", e);
    return NextResponse.json({ ok: false, message: "অডিও পড়া যায়নি" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { demoStore, randomCode } from "@/lib/store";
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  if (b.action === "create") {
    if (!b.pin || String(b.pin).length < 4) return NextResponse.json({ ok: false, message: "কমপক্ষে ৪ সংখ্যার PIN দিন" }, { status: 400 });
    const code = randomCode(16);
    demoStore.vaults.set(code, { pin: String(b.pin), unlockAt: String(b.unlockAt || ""), title: String(b.title || "পারিবারিক ভল্ট").slice(0,120), note: String(b.note || "").slice(0,2000) });
    return NextResponse.json({ ok: true, code, message: "ভল্ট তৈরি হয়েছে। গোপন কোড ও PIN যত্নে রাখুন — অ্যাকাউন্ট ছাড়া এটাই চাবি।" });
  }
  if (b.action === "open") {
    const v = demoStore.vaults.get(String(b.code || ""));
    if (!v || v.pin !== String(b.pin || "")) return NextResponse.json({ ok: false, message: "কোড বা PIN মেলেনি" }, { status: 403 });
    const locked = v.unlockAt && new Date(v.unlockAt).getTime() > Date.now();
    return NextResponse.json({ ok: true, locked: Boolean(locked), unlockAt: v.unlockAt, title: v.title, note: locked ? "" : v.note });
  }
  return NextResponse.json({ ok: false }, { status: 400 });
}

import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { demoStore } from "@/lib/store";
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({ ok: true, pending: demoStore.recordings, audit: demoStore.audit.slice(-50) });
}
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const rec = demoStore.recordings.find(r => r.id === b.id);
  if (rec && ["approved","rejected","removed"].includes(b.status)) {
    rec.status = b.status;
    if (b.voiceType === "dada" || b.voiceType === "dadi") rec.fields.voiceType = b.voiceType;
    demoStore.audit.push(`moderate:${rec.id}:${b.status}:${new Date().toISOString()}`);
  }
  if (b.action === "ban") demoStore.audit.push(`ban:${String(b.target || "").slice(0,100)}`);
  return NextResponse.json({ ok: true });
}

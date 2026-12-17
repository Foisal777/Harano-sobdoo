import { NextResponse } from "next/server";
import { storageMode, r2Configured, supabaseStorageConfigured } from "@/lib/storage";

/**
 * POST /api/upload-url — স্টোরেজ স্ট্যাটাস।
 *
 * অডিও আপলোড এখন সরাসরি `POST /api/recordings`-এর মাধ্যমে সার্ভারে হয়
 * (R2 → Supabase Storage ফলব্যাকসহ, `lib/storage.ts`) — ক্লায়েন্ট-সাইড
 * presigned PUT-এর দরকার নেই। এই endpoint শুধু কনফিগারেশন যাচাইয়ের জন্য।
 */
export async function POST() {
  const mode = storageMode();
  return NextResponse.json({
    ok: true,
    storage: mode,
    r2: r2Configured(),
    supabaseStorage: supabaseStorageConfigured(),
    message:
      mode === "demo"
        ? "স্টোরেজ কনফিগ নেই — অডিও ডেমো মোডে (ইন-মেমরি) যাবে। .env.local-এ R2 বা Supabase সেট করুন।"
        : `স্টোরেজ প্রস্তুত (${mode}) — অডিও সরাসরি /api/recordings দিয়ে জমা হবে।`,
  });
}

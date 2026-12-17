// Voice-file storage — R2 (README-এর প্রাথমিক পথ) অথবা Supabase Storage।
// কোনোটাই না থাকলে demo mode (ডাটা নেই, শুধু মেটাডাটা)। Env-এ "your-…" placeholder
// থাকলেও configured ধরা হয় না — ভুল কনফিগে সাইলেন্টলি ব্যর্থ হওয়ার বদলে সাফল্য আসে।
import { createHash, createHmac } from "node:crypto";
import { supabaseAdmin, supabaseAnonServer } from "./supabase";

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "recordings";
const MAX_BYTES = 8 * 1024 * 1024;

/** Placeholder value (যেমন `your-project-ref`) কিনা যাচাই। */
const real = (v?: string) => Boolean(v && v.trim() && !/your-|example\.com|placeholder|change-this/i.test(v));

export function r2Configured(): boolean {
  return real(process.env.R2_ACCOUNT_ID) && real(process.env.R2_ACCESS_KEY_ID) &&
    real(process.env.R2_SECRET_ACCESS_KEY) && real(process.env.R2_BUCKET) && real(process.env.R2_PUBLIC_URL);
}

export function supabaseStorageConfigured(): boolean {
  return Boolean(supabaseAdmin() ?? supabaseAnonServer());
}

export type StorageMode = "r2" | "supabase" | "demo";

/** কোন স্টোরেজ ব্যবহার হবে — অ্যাডমিন প্যানেলের ডায়াগনস্টিক্সের জন্য। */
export function storageMode(): StorageMode {
  if (r2Configured()) return "r2";
  if (supabaseStorageConfigured()) return "supabase";
  return "demo";
}

export interface StoredAudio { url: string; path: string; bytes: number }

function extFor(contentType: string): string {
  if (contentType.includes("mp4")) return "m4a";
  if (contentType.includes("ogg")) return "ogg";
  if (contentType.includes("mpeg")) return "mp3";
  if (contentType.includes("wav")) return "wav";
  return "webm";
}

/**
 * রেকর্ড করা অডিও সংরক্ষণ করে পাবলিক URL ফেরত দেয়।
 * R2 → Supabase Storage → কিছুই না (null, কলার সিদ্ধান্ত নেবে)।
 */
export async function uploadVoice(body: Buffer, contentType: string): Promise<StoredAudio | null> {
  const ext = extFor(contentType);
  const day = new Date().toISOString().slice(0, 10);
  const key = `voices/${day}/${crypto.randomUUID()}.${ext}`;

  if (r2Configured()) {
    try {
      await r2Put(key, body, contentType);
      const base = (process.env.R2_PUBLIC_URL || "").replace(/\/+$/, "");
      return { url: `${base}/${key}`, path: key, bytes: body.length };
    } catch (err) {
      console.error("[storage] R2 upload failed, falling back:", err);
    }
  }

  const sb = supabaseAdmin() ?? supabaseAnonServer();
  if (sb) {
    try {
      let res = await sb.storage.from(BUCKET).upload(key, body, { contentType, upsert: false });
      if (res.error) {
        const msg = res.error.message || "";
        // Bucket নেই থাকলে একবার বানিয়ে আবার চেষ্টা (service role পারবে)।
        if (/bucket|not found|404/i.test(msg)) {
          await sb.storage.createBucket(BUCKET, {
            public: true,
            fileSizeLimit: MAX_BYTES,
            allowedMimeTypes: ["audio/*"],
          }).catch(() => undefined);
          res = await sb.storage.from(BUCKET).upload(key, body, { contentType, upsert: false });
        }
      }
      if (res.error) throw new Error(res.error.message);
      const { data: pub } = sb.storage.from(BUCKET).getPublicUrl(key);
      if (pub?.publicUrl) return { url: pub.publicUrl, path: key, bytes: body.length };
      throw new Error("publicUrl পাওয়া যায়নি");
    } catch (err) {
      console.error("[storage] Supabase Storage upload failed:", err);
      return null;
    }
  }
  return null;
}

/* ---------------- Cloudflare R2 (S3-compatible, SigV4 server-side PUT) ------------- */

function hmac(key: Buffer | string, data: string): Buffer {
  return createHmac("sha256", key).update(data, "utf8").digest();
}

async function r2Put(key: string, body: Buffer, contentType: string): Promise<void> {
  const accountId = process.env.R2_ACCOUNT_ID!;
  const accessKey = process.env.R2_ACCESS_KEY_ID!;
  const secretKey = process.env.R2_SECRET_ACCESS_KEY!;
  const bucket = process.env.R2_BUCKET!;
  const host = `${accountId}.r2.cloudflarestorage.com`;
  const region = "auto";
  const service = "s3";

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, ""); // YYYYMMDDTHHMMSSZ
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = createHash("sha256").update(body).digest("hex");
  // key-এ শুধু safe chars (letters/digits/-_/.) আমরা নিজেই বানাই — encoding প্রয়োজন নেই।
  const canonicalUri = `/${bucket}/${key}`;
  const canonicalHeaders =
    `content-type:${contentType}\n` +
    `host:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = `PUT\n${canonicalUri}\n\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`;
  const scope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign =
    `AWS4-HMAC-SHA256\n${amzDate}\n${scope}\n` +
    createHash("sha256").update(canonicalRequest, "utf8").digest("hex");
  const kDate = hmac(`AWS4${secretKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, "aws4_request");
  const signature = createHmac("sha256", kSigning).update(stringToSign, "utf8").digest("hex");
  const authorization =
    `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(`https://${host}${canonicalUri}`, {
    method: "PUT",
    headers: {
      "content-type": contentType,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
      authorization,
    },
    body: new Uint8Array(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`R2 PUT ${res.status}: ${text.slice(0, 300)}`);
  }
}

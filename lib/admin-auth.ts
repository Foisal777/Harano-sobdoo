import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
const secret = () => process.env.ADMIN_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "demo-only-change-me";
export function adminConfigured() { return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD); }
export function checkCredentials(email: string, password: string) {
  const e = process.env.ADMIN_EMAIL || "admin@harano-shobdo.local";
  const p = process.env.ADMIN_PASSWORD || "harano-admin-demo";
  return email.trim().toLowerCase() === e.toLowerCase() && password === p;
}
export function makeToken(email: string) {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + 12 * 3600e3 })).toString("base64url");
  const sig = createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}
export async function isAdmin() {
  const t = (await cookies()).get("hs-admin")?.value; if (!t) return false;
  const [payload, sig] = t.split("."); if (!payload || !sig) return false;
  const expect = createHmac("sha256", secret()).update(payload).digest("base64url");
  try { if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) return false; } catch { return false; }
  try { return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Date.now(); } catch { return false; }
}

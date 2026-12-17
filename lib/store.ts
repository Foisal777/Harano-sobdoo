// Server-side in-memory demo store (used only when Supabase/R2 env is absent).
// Production: configure Supabase + R2; see README. Demo data is flagged and removable.
export interface PendingRec { id:string; fields:Record<string,string>; deleteCode:string; status:string; createdAt:string; audioBytes:number; audioUrl?: string; audioData?: string; audioType?: string }
export const demoStore: { recordings: PendingRec[]; votes: Set<string>; vaults: Map<string,{pin:string;unlockAt:string;title:string;note:string}>; audit: string[] } =
  (globalThis as unknown as { __hsStore?: typeof demoStore }).__hsStore ??
  ((globalThis as unknown as { __hsStore?: typeof demoStore }).__hsStore = { recordings: [], votes: new Set(), vaults: new Map(), audit: [] });
export const randomCode = (n=10) => Array.from(crypto.getRandomValues(new Uint8Array(n))).map(b=>"ABCDEFGHJKMNPQRSTUVWXYZ23456789"[b%31]).join("");

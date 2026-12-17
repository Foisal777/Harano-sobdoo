"use client";
// Client-side live bundle — একবার fetch করে মডিউল-ক্যাশে রাখে।
// concept/share/compare/search-এর মতো client পেজ এটা ব্যবহার করবে।
import { useEffect, useState } from "react";
import type { Concept, District, Recording, Variant } from "./types";

export interface ClientLiveBundle {
  ok: boolean;
  recordings: Recording[];
  variants: Variant[];
  concepts: Concept[];
  counts: Record<string, number>;
}

const EMPTY: ClientLiveBundle = {
  ok: false,
  recordings: [],
  variants: [],
  concepts: [],
  counts: {},
};

let cache: ClientLiveBundle | null = null;
let inflight: Promise<ClientLiveBundle> | null = null;

async function fetchBundle(): Promise<ClientLiveBundle> {
  if (cache) return cache;
  if (!inflight) {
    inflight = fetch("/api/recordings", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j): ClientLiveBundle => {
        if (!j?.ok) return EMPTY;
        const b: ClientLiveBundle = {
          ok: true,
          recordings: j.recordings ?? [],
          variants: j.variants ?? [],
          concepts: j.concepts ?? [],
          counts: j.counts ?? {},
        };
        cache = b;
        return b;
      })
      .catch(() => EMPTY)
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export function useLiveBundle(): ClientLiveBundle {
  const [b, setB] = useState<ClientLiveBundle>(cache ?? EMPTY);
  useEffect(() => {
    let alive = true;
    fetchBundle().then((x) => {
      if (alive) setB(x);
    });
    return () => {
      alive = false;
    };
  }, []);
  return b;
}

/** static district id = DB slug ধরে merged count দেয়। */
export function liveCountFor(district: District, live: ClientLiveBundle): number {
  return live.counts[district.id] ?? 0;
}

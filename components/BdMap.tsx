"use client";

/**
 * BdMap — হারানো শব্দের বাংলাদেশ মানচিত্র।
 * Real 64-district boundary polygons (geoBoundaries gbOpen ADM2, source
 * BBS / OCHA ROAP, CC BY 3.0 IGO — see lib/district-boundaries.ts and
 * CREDITS.md) projected to SVG (equirectangular, cos-latitude corrected).
 * No tiles, no CDN, no deps. Choropleth: each district is filled with its
 * division colour, shaded deeper by voice count; silent districts stay
 * dark (only faintly tinted), waiting for a first voice.
 */

import { useId, useMemo, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent, WheelEvent as ReactWheelEvent } from "react";
import type { District } from "../lib/types";
import { divisions, districts, variants, districtVoiceCount } from "../lib/data";
import { districtBoundaries, districtLabelAnchors } from "../lib/district-boundaries";

/* ------------------------------------------------------------------ */
/* Projection                                                          */
/* ------------------------------------------------------------------ */

const W = 470;
const H = 640;
const LNG0 = 87.9;
const LAT_TOP = 26.85;
const SX = 86; // svg units per degree lng  (~102 km/deg at 23.7°N)
const SY = 96; // svg units per degree lat  (~111 km/deg)

const px = (lng: number) => 20 + (lng - LNG0) * SX;
const py = (lat: number) => 15 + (LAT_TOP - lat) * SY;
const pt = (lng: number, lat: number) => `${px(lng).toFixed(1)},${py(lat).toFixed(1)}`;

/** District boundary polygons as SVG paths, projected once at module load. */
const boundaryPaths = new Map<string, string>(
  Object.entries(districtBoundaries).map(([id, rings]) => [
    id,
    rings
      .split(";")
      .map(
        (ring) =>
          "M" +
          ring
            .split(" ")
            .map((point) => {
              const [lng, lat] = point.split(",").map(Number);
              return pt(lng, lat);
            })
            .join(" L") +
          " Z",
      )
      .join(" "),
  ]),
);

/** Interior label anchor (lng/lat) for a district, centroid as fallback. */
const anchorOf = (d: District): [number, number] =>
  districtLabelAnchors[d.id] ?? [d.lng, d.lat];

/* ------------------------------------------------------------------ */
/* Rivers                                                              */
/* ------------------------------------------------------------------ */

interface River { nameBn: string; nameEn: string; width: number; labelAt: [number, number]; labelAngle: number; points: [number, number][] }

const RIVERS: River[] = [
  {
    nameBn: "তিস্তা", nameEn: "Teesta", width: 2.2, labelAt: [89.28, 25.92], labelAngle: 38,
    points: [[88.62, 26.52], [88.95, 26.15], [89.3, 25.92], [89.58, 25.62], [89.72, 25.3], [89.76, 25.08]],
  },
  {
    nameBn: "যমুনা", nameEn: "Jamuna", width: 3.6, labelAt: [89.52, 24.62], labelAngle: 82,
    points: [[89.9, 26.0], [89.8, 25.55], [89.7, 25.05], [89.66, 24.62], [89.74, 24.22], [89.96, 23.96]],
  },
  {
    nameBn: "পদ্মা", nameEn: "Padma", width: 3.8, labelAt: [89.35, 23.82], labelAngle: -4,
    points: [[88.08, 24.68], [88.55, 24.38], [89.08, 24.06], [89.58, 23.96], [90.02, 23.92], [90.4, 23.66], [90.62, 23.3]],
  },
  {
    nameBn: "সুরমা", nameEn: "Surma", width: 2.4, labelAt: [91.62, 25.02], labelAngle: -2,
    points: [[92.32, 24.92], [91.9, 24.92], [91.45, 24.9], [91.08, 24.84], [90.96, 24.58]],
  },
  {
    nameBn: "মেঘনা", nameEn: "Meghna", width: 3.8, labelAt: [90.92, 23.62], labelAngle: 74,
    points: [[91.2, 24.72], [91.02, 24.38], [90.86, 24.02], [90.74, 23.66], [90.64, 23.28], [90.74, 22.92], [90.86, 22.55], [90.9, 22.24]],
  },
];

const riverPath = (r: River) =>
  r.points.map(([lng, lat], i) => `${i === 0 ? "M" : "L"}${pt(lng, lat)}`).join(" ");

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const bnNum = (n: number) => n.toLocaleString("bn-BD");

/** Deterministic pseudo-random in [0,1) from a string seed (firefly offsets). */
function seeded(seed: string, salt: number): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

interface View { k: number; x: number; y: number }
const HOME: View = { k: 1, x: 0, y: 0 };
const clampK = (k: number) => Math.min(6, Math.max(1, k));

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export interface BdMapProps {
  selectedDistrictId?: string;
  onSelect?: (district: District) => void;
  highlightVariantWord?: string;
  compact?: boolean;
  /** লাইভ (Supabase/ডেমো-স্টোর) অতিরিক্ত কণ্ঠসংখ্যা — districtId → count */
  counts?: Record<string, number>;
}

type Layer = "voices" | "endangered" | "rivers" | "names";
const LAYER_LABELS: { key: Layer; label: string }[] = [
  { key: "voices", label: "কণ্ঠ" },
  { key: "endangered", label: "বিপন্ন" },
  { key: "rivers", label: "নদী" },
  { key: "names", label: "নাম" },
];

export default function BdMap({
  selectedDistrictId,
  onSelect,
  highlightVariantWord,
  compact = false,
  counts: liveCounts,
}: BdMapProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [view, setView] = useState<View>(HOME);
  const [layers, setLayers] = useState<Record<Layer, boolean>>({
    voices: true, endangered: true, rivers: true, names: true,
  });
  const [tappedId, setTappedId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchDist = useRef<number | null>(null);
  const dragged = useRef(false);

  const divisionById = useMemo(
    () => new Map(divisions.map((d) => [d.id, d])),
    [],
  );

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of districts) m.set(d.id, districtVoiceCount(d.id) + (liveCounts?.[d.id] ?? 0));
    return m;
  }, [liveCounts]);

  const maxCount = useMemo(() => Math.max(1, ...counts.values()), [counts]);

  /** Division label anchors = centroid of member districts. */
  const divisionAnchors = useMemo(
    () =>
      divisions.map((div) => {
        const members = districts.filter((d) => d.divisionId === div.id);
        const n = Math.max(1, members.length);
        return {
          div,
          x: members.reduce((s, d) => s + px(anchorOf(d)[0]), 0) / n,
          y: members.reduce((s, d) => s + py(anchorOf(d)[1]), 0) / n,
        };
      }),
    [],
  );

  /** Endangered variants grouped by district (fireflies). */
  const endangeredByDistrict = useMemo(() => {
    const m = new Map<string, number>();
    for (const v of variants) {
      if (v.endangered) m.set(v.districtId, (m.get(v.districtId) ?? 0) + 1);
    }
    return m;
  }, []);

  /** Districts where the highlighted word is spoken. */
  const highlightIds = useMemo(() => {
    if (!highlightVariantWord) return null;
    const q = highlightVariantWord.trim().toLowerCase();
    const s = new Set<string>();
    for (const v of variants) {
      if (v.wordBn === highlightVariantWord || v.roman.toLowerCase() === q) {
        s.add(v.districtId);
      }
    }
    return s;
  }, [highlightVariantWord]);

  const dhaka = districts.find((d) => d.slug === "dhaka") ?? districts[0];
  const activeId = tappedId ?? selectedDistrictId ?? null;
  const active = districts.find((d) => d.id === activeId) ?? null;
  const activeCount = active ? counts.get(active.id) ?? 0 : 0;

  /* ---------------- zoom / pan ---------------- */

  const zoomAt = (factor: number, cx = W / 2, cy = H / 2) => {
    setView((v) => {
      const k = clampK(v.k * factor);
      const f = k / v.k;
      return { k, x: cx - (cx - v.x) * f, y: cy - (cy - v.y) * f };
    });
  };

  const toSvgCoords = (clientX: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: W / 2, y: H / 2 };
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H,
    };
  };

  const onWheel = (e: ReactWheelEvent) => {
    const { x, y } = toSvgCoords(e.clientX, e.clientY);
    zoomAt(e.deltaY < 0 ? 1.18 : 1 / 1.18, x, y);
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    dragged.current = false;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinchDist.current = Math.hypot(a.x - b.x, a.y - b.y);
    }
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const rect = svgRef.current?.getBoundingClientRect();
    const scaleX = rect ? W / rect.width : 1;
    const scaleY = rect ? H / rect.height : 1;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.current.size === 2 && pinchDist.current) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const mid = toSvgCoords((a.x + b.x) / 2, (a.y + b.y) / 2);
      if (dist > 0) zoomAt(dist / pinchDist.current, mid.x, mid.y);
      pinchDist.current = dist;
      dragged.current = true;
      return;
    }
    const dx = (e.clientX - prev.x) * scaleX;
    const dy = (e.clientY - prev.y) * scaleY;
    if (Math.abs(dx) + Math.abs(dy) > 2) dragged.current = true;
    if (dragged.current) {
      setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
    }
  };

  const onPointerUp = (e: ReactPointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchDist.current = null;
  };

  const pick = (d: District) => {
    if (dragged.current) return; // it was a pan, not a tap
    setTappedId(d.id);
    onSelect?.(d);
  };

  /* ---------------- scale bar ---------------- */
  const unitsPerKm = (SX / 102) * view.k; // 1° lng ≈ 102 km at 23.7°N
  const scaleKm = [10, 20, 50, 100, 200].reduce((best, km) =>
    Math.abs(km * unitsPerKm - 84) < Math.abs(best * unitsPerKm - 84) ? km : best,
  );
  const scaleW = scaleKm * unitsPerKm;

  const showDistrictNames = layers.names && view.k >= 1.7;
  const showDivisionNames = layers.names && view.k < 1.7;

  const toggleBtn = (on: boolean): CSSProperties => ({
    padding: "4px 12px",
    borderRadius: 999,
    fontSize: 13,
    lineHeight: 1.5,
    cursor: "pointer",
    border: `1px solid ${on ? "#f5b942" : "rgba(245,185,66,.35)"}`,
    background: on ? "rgba(245,185,66,.18)" : "rgba(13,17,48,.55)",
    color: on ? "#ffd98a" : "#aab3d6",
    transition: "all .15s",
  });

  const zoomBtn: CSSProperties = {
    width: 34, height: 34, borderRadius: 10, fontSize: 17, lineHeight: 1,
    cursor: "pointer", border: "1px solid rgba(245,185,66,.4)",
    background: "rgba(13,17,48,.75)", color: "#ffd98a",
    display: "flex", alignItems: "center", justifyContent: "center",
  };

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{
        background:
          "radial-gradient(120% 90% at 50% 0%, #1b2150 0%, #11163c 45%, #0a0e2c 100%)",
        borderRadius: 18,
        border: "1px solid rgba(245,185,66,.22)",
        boxShadow: "0 18px 50px rgba(3,5,25,.55), inset 0 1px 0 rgba(255,255,255,.06)",
        fontFamily: "inherit",
        color: "#e8eaf6",
      }}
    >
      {/* layer toggles */}
      <div
        className="absolute z-10 flex flex-wrap gap-1.5"
        style={{ top: 10, left: 10, maxWidth: "calc(100% - 64px)" }}
        role="group"
        aria-label="মানচিত্রের স্তর"
      >
        {LAYER_LABELS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={layers[key]}
            onClick={() => setLayers((l) => ({ ...l, [key]: !l[key] }))}
            style={toggleBtn(layers[key])}
          >
            {label}
          </button>
        ))}
      </div>

      {/* zoom controls */}
      <div className="absolute z-10 flex flex-col gap-1.5" style={{ top: 10, right: 10 }}>
        <button type="button" aria-label="বড় করুন" style={zoomBtn} onClick={() => zoomAt(1.4)}>+</button>
        <button type="button" aria-label="ছোট করুন" style={zoomBtn} onClick={() => zoomAt(1 / 1.4)}>−</button>
        <button
          type="button"
          aria-label="মানচিত্র রিসেট"
          style={{ ...zoomBtn, fontSize: 14 }}
          onClick={() => setView(HOME)}
        >
          ⌂
        </button>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="block w-full select-none"
        style={{
          height: compact ? "min(62vh, 430px)" : "min(82vh, 720px)",
          maxWidth: compact ? 540 : 680,
          marginInline: "auto",
          touchAction: "none",
          cursor: view.k > 1 ? "grab" : "default",
        }}
        role="img"
        aria-label="বাংলাদেশের মানচিত্র — জেলায় জেলায় সংগৃহীত কণ্ঠ"
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <defs>
          <radialGradient id={`land-${uid}`} gradientUnits="userSpaceOnUse" cx={W / 2} cy={H * 0.38} r={H * 0.75}>
            <stop offset="0%" stopColor="#2a3168" />
            <stop offset="60%" stopColor="#20265a" />
            <stop offset="100%" stopColor="#171c47" />
          </radialGradient>
          <radialGradient id={`sea-${uid}`} cx="50%" cy="115%" r="80%">
            <stop offset="0%" stopColor="#123a5e" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#0a0e2c" stopOpacity="0" />
          </radialGradient>
          <filter id={`glow-${uid}`} x="-120%" y="-120%" width="340%" height="340%">
            <feGaussianBlur stdDeviation="3.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* sea wash + graticule (fixed backdrop) */}
        <rect x={0} y={0} width={W} height={H} fill={`url(#sea-${uid})`} />

        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          {/* graticule */}
          {[88, 89, 90, 91, 92].map((lng) => (
            <g key={`lng${lng}`}>
              <line x1={px(lng)} y1={8} x2={px(lng)} y2={H - 8} stroke="#8fa0e8" strokeOpacity={0.09} strokeWidth={0.7 / view.k} strokeDasharray="3 5" />
              <text x={px(lng) + 3} y={H - 12} fontSize={9 / Math.sqrt(view.k)} fill="#7c88c4" opacity={0.75}>{bnNum(lng)}°পূ</text>
            </g>
          ))}
          {[21, 22, 23, 24, 25, 26].map((lat) => (
            <g key={`lat${lat}`}>
              <line x1={8} y1={py(lat)} x2={W - 8} y2={py(lat)} stroke="#8fa0e8" strokeOpacity={0.09} strokeWidth={0.7 / view.k} strokeDasharray="3 5" />
              <text x={10} y={py(lat) - 3} fontSize={9 / Math.sqrt(view.k)} fill="#7c88c4" opacity={0.75}>{bnNum(lat)}°উ</text>
            </g>
          ))}

          {/* neighbour + sea labels */}
          <text x={15} y={py(23.9)} fontSize={15} letterSpacing={4} fill="#6d79b8" opacity={0.55} transform={`rotate(-90 15 ${py(23.9)})`} textAnchor="middle">ভারত</text>
          <text x={px(92.62)} y={py(21.3)} fontSize={12} letterSpacing={3} fill="#6d79b8" opacity={0.55} transform={`rotate(72 ${px(92.62)} ${py(21.3)})`} textAnchor="middle">মিয়ানমার</text>
          <text x={px(89.95)} y={py(20.78)} fontSize={17} letterSpacing={6} fill="#7fb6d9" opacity={0.8} textAnchor="middle" fontStyle="italic">বঙ্গোপসাগর</text>

          {/* land base: district polygons with a gold outer halo */}
          <g pointerEvents="none" aria-hidden="true">
            {districts.map((d) => (
              <path
                key={`base-${d.id}`}
                d={boundaryPaths.get(d.id)}
                fill={`url(#land-${uid})`}
                fillRule="evenodd"
                stroke="#f5b942"
                strokeOpacity={0.2}
                strokeWidth={3.4 / view.k}
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* district choropleth: real boundary polygons */}
          {districts.map((d) => {
            const path = boundaryPaths.get(d.id);
            if (!path) return null;
            const count = counts.get(d.id) ?? 0;
            const div = divisionById.get(d.divisionId);
            const color = div?.color ?? "#f5b942";
            const silent = count === 0;
            const isHover = d.id === hoverId;
            const highlighted = highlightIds?.has(d.id) ?? false;
            const dimmed = highlightIds !== null && !highlighted;
            const fillOpacity = !layers.voices
              ? 0.5
              : silent
                ? isHover ? 0.32 : 0.16
                : Math.min(1, 0.42 + 0.53 * Math.min(1, count / Math.max(8, maxCount)) + (isHover ? 0.14 : 0));
            return (
              <g
                key={d.id}
                opacity={dimmed ? 0.28 : 1}
                style={{ cursor: "pointer", outline: "none" }}
                role="button"
                tabIndex={0}
                aria-label={`${d.nameBn} (${d.nameEn}) — ${bnNum(count)}টি কণ্ঠ`}
                onClick={() => pick(d)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(d); }
                }}
                onMouseEnter={() => setHoverId(d.id)}
                onMouseLeave={() => setHoverId(null)}
                onFocus={() => setHoverId(d.id)}
                onBlur={() => setHoverId(null)}
              >
                <title>{`${d.nameBn} · ${d.nameEn} — ${silent ? "এখনো কোনো কণ্ঠ নেই" : `${bnNum(count)}টি কণ্ঠ`}`}</title>
                <path
                  d={path}
                  fillRule="evenodd"
                  fill={color}
                  fillOpacity={fillOpacity}
                  stroke="rgba(201,208,242,.38)"
                  strokeWidth={0.85 / Math.sqrt(view.k)}
                  strokeLinejoin="round"
                />
              </g>
            );
          })}

          {/* highlighted-word districts: pulsing amber outline */}
          {highlightIds && (
            <g pointerEvents="none" fill="none" stroke="#ffb02e" strokeLinejoin="round">
              {districts
                .filter((d) => highlightIds.has(d.id))
                .map((d) => (
                  <path key={`hl-${d.id}`} d={boundaryPaths.get(d.id)} fillRule="evenodd" strokeWidth={2.2 / Math.sqrt(view.k)}>
                    <animate attributeName="stroke-opacity" values="0.95;0.3;0.95" dur="1.8s" repeatCount="indefinite" />
                  </path>
                ))}
            </g>
          )}

          {/* hover / selected district outline, above neighbours */}
          {[hoverId, activeId].map((id, i) => {
            if (!id || (i === 0 && id === activeId)) return null;
            const path = boundaryPaths.get(id);
            if (!path) return null;
            const selected = i === 1;
            return (
              <path
                key={`ov-${i}-${id}`}
                d={path}
                fillRule="evenodd"
                fill={selected ? "#ffb02e" : "#ffffff"}
                fillOpacity={selected ? 0.16 : 0.08}
                stroke={selected ? "#ffb02e" : "#ffd98a"}
                strokeWidth={(selected ? 2.4 : 1.6) / Math.sqrt(view.k)}
                strokeLinejoin="round"
                pointerEvents="none"
                filter={selected ? `url(#glow-${uid})` : undefined}
              />
            );
          })}

          {/* rivers */}
          {layers.rivers && (
            <g fill="none" strokeLinecap="round" pointerEvents="none">
              {RIVERS.map((r) => (
                <g key={r.nameEn}>
                  <path d={riverPath(r)} stroke="#57b6e8" strokeOpacity={0.28} strokeWidth={(r.width + 3.4) / Math.sqrt(view.k)} />
                  <path d={riverPath(r)} stroke="#8fd3f5" strokeOpacity={0.9} strokeWidth={r.width / Math.sqrt(view.k)} />
                </g>
              ))}
            </g>
          )}
          {layers.rivers && layers.names && RIVERS.map((r) => (
            <text
              key={`lbl-${r.nameEn}`}
              x={px(r.labelAt[0])}
              y={py(r.labelAt[1])}
              fontSize={11 / Math.sqrt(view.k)}
              fill="#a8dcf7"
              opacity={0.9}
              textAnchor="middle"
              transform={`rotate(${r.labelAngle} ${px(r.labelAt[0])} ${py(r.labelAt[1])})`}
              pointerEvents="none"
              style={{ paintOrder: "stroke", stroke: "#11163c", strokeWidth: 3 / Math.sqrt(view.k) }}
            >
              {r.nameBn}
            </text>
          ))}

          {/* division labels (low zoom) */}
          {showDivisionNames && divisionAnchors.map(({ div, x, y }) => (
            <text
              key={`div-${div.id}`}
              x={x}
              y={y - 16}
              fontSize={14.5}
              fontWeight={700}
              letterSpacing={1.5}
              fill="#f2e7c9"
              opacity={0.88}
              textAnchor="middle"
              pointerEvents="none"
              style={{ paintOrder: "stroke", stroke: "rgba(10,14,44,.85)", strokeWidth: 3.5 }}
            >
              {div.nameBn}
            </text>
          ))}

          {/* voice dots + district names at label anchors */}
          {districts.map((d) => {
            const count = counts.get(d.id) ?? 0;
            const [alng, alat] = anchorOf(d);
            const dimmed = highlightIds !== null && !highlightIds.has(d.id);
            return (
              <g key={`lbl-${d.id}`} pointerEvents="none" opacity={dimmed ? 0.28 : 1}>
                {layers.voices && count > 0 && (
                  <circle
                    cx={px(alng)}
                    cy={py(alat)}
                    r={1.7 + Math.sqrt(count / maxCount) * 1.9}
                    fill="#fff7e0"
                    opacity={0.95}
                    filter={count >= maxCount * 0.6 ? `url(#glow-${uid})` : undefined}
                  />
                )}
                {showDistrictNames && d.slug !== "dhaka" && (
                  <text
                    x={px(alng)}
                    y={py(alat) - (layers.voices && count > 0 ? 6 / Math.sqrt(view.k) : 0)}
                    fontSize={10.5 / view.k + 3.2}
                    fill="#eef0ff"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{ paintOrder: "stroke", stroke: "rgba(10,14,44,.9)", strokeWidth: 3 / view.k }}
                  >
                    {d.nameBn}
                  </text>
                )}
              </g>
            );
          })}

          {/* endangered fireflies */}
          {layers.endangered && districts.map((d) => {
            const n = endangeredByDistrict.get(d.id) ?? 0;
            if (n === 0) return null;
            return (
              <g key={`ff-${d.id}`} pointerEvents="none" filter={`url(#glow-${uid})`}>
                {Array.from({ length: Math.min(n, 5) }, (_, i) => {
                  const ang = seeded(d.id, i * 7 + 1) * Math.PI * 2;
                  const dist = 9 + seeded(d.id, i * 13 + 2) * 9;
                  const [alng, alat] = anchorOf(d);
                  const fx = px(alng) + Math.cos(ang) * dist;
                  const fy = py(alat) + Math.sin(ang) * dist;
                  const dur = 2.2 + seeded(d.id, i * 17 + 3) * 2.4;
                  return (
                    <circle key={i} cx={fx} cy={fy} r={2.1} fill="#ffe066">
                      <animate attributeName="opacity" values="0.15;1;0.15" dur={`${dur}s`} begin={`${seeded(d.id, i * 19 + 4) * dur}s`} repeatCount="indefinite" />
                      <animate attributeName="r" values="1.4;2.6;1.4" dur={`${dur}s`} begin={`${seeded(d.id, i * 19 + 4) * dur}s`} repeatCount="indefinite" />
                    </circle>
                  );
                })}
              </g>
            );
          })}

          {/* Dhaka capital star */}
          {dhaka && (
            <g pointerEvents="none" filter={`url(#glow-${uid})`}>
              <path
                d={starPath(px(dhaka.lng), py(dhaka.lat), 8.5 / Math.sqrt(view.k), 3.6 / Math.sqrt(view.k))}
                fill="#ffb02e"
                stroke="#fff3d6"
                strokeWidth={0.9 / Math.sqrt(view.k)}
                strokeLinejoin="round"
              />
              {layers.names && view.k >= 1.7 && (
                <text
                  x={px(dhaka.lng) + 11 / Math.sqrt(view.k)}
                  y={py(dhaka.lat) + 4}
                  fontSize={12.5 / Math.sqrt(view.k)}
                  fontWeight={700}
                  fill="#ffd98a"
                  style={{ paintOrder: "stroke", stroke: "rgba(10,14,44,.9)", strokeWidth: 3.5 / Math.sqrt(view.k) }}
                >
                  ঢাকা ★
                </text>
              )}
            </g>
          )}
        </g>

        {/* compass (fixed) */}
        <g transform={`translate(${W - 34} ${compact ? 118 : 128})`} pointerEvents="none">
          <circle r={17} fill="rgba(13,17,48,.72)" stroke="rgba(245,185,66,.45)" />
          <path d="M0,-13 L4,3 L0,0 L-4,3 Z" fill="#ffb02e" />
          <path d="M0,13 L4,-3 L0,0 L-4,-3 Z" fill="#5b67a8" opacity={0.8} />
          <text y={-21} textAnchor="middle" fontSize={11} fontWeight={700} fill="#ffd98a">উ</text>
        </g>

        {/* scale bar (fixed, zoom-aware) */}
        <g transform={`translate(16 ${H - 34})`} pointerEvents="none">
          <rect x={-6} y={-16} width={scaleW + 12} height={30} rx={7} fill="rgba(13,17,48,.66)" />
          <rect x={0} y={0} width={scaleW / 2} height={5} fill="#ffd98a" />
          <rect x={scaleW / 2} y={0} width={scaleW / 2} height={5} fill="none" stroke="#ffd98a" strokeWidth={1} />
          <text x={0} y={-4} fontSize={9.5} fill="#c9d0f2">০</text>
          <text x={scaleW} y={-4} fontSize={9.5} fill="#c9d0f2" textAnchor="end">{bnNum(scaleKm)} কিমি</text>
        </g>
      </svg>

      {/* tapped-district tooltip card */}
      {active && (
        <div
          className="absolute z-20"
          style={{
            left: 12, right: 12, bottom: compact ? 34 : 44,
            maxWidth: 340, marginInline: "auto",
            background: "linear-gradient(160deg, rgba(30,36,84,.97), rgba(15,19,52,.97))",
            border: "1px solid rgba(245,185,66,.5)",
            borderRadius: 14,
            padding: "12px 14px",
            boxShadow: "0 14px 36px rgba(2,4,20,.65)",
          }}
          role="dialog"
          aria-label={`${active.nameBn} জেলার তথ্য`}
        >
          <button
            type="button"
            aria-label="বন্ধ করুন"
            onClick={() => setTappedId(null)}
            style={{
              position: "absolute", top: 6, right: 10, background: "none",
              border: "none", color: "#aab3d6", fontSize: 17, cursor: "pointer", lineHeight: 1,
            }}
          >
            ×
          </button>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 20, fontWeight: 800, color: "#fff3d6" }}>{active.nameBn}</span>
            <span style={{ fontSize: 13, color: "#aab3d6" }}>{active.nameEn}</span>
            {active.slug === "dhaka" && <span style={{ color: "#ffb02e", fontSize: 13 }}>★ রাজধানী</span>}
          </div>
          <div style={{ fontSize: 13.5, color: "#c9d0f2", marginTop: 3 }}>
            <span
              style={{
                display: "inline-block", width: 9, height: 9, borderRadius: 99,
                background: divisionById.get(active.divisionId)?.color ?? "#f5b942",
                marginRight: 6,
              }}
            />
            {divisionById.get(active.divisionId)?.nameBn ?? ""} বিভাগ
            {" · "}
            {activeCount > 0 ? (
              <span>🪔 {bnNum(activeCount)}টি কণ্ঠ সংগৃহীত</span>
            ) : (
              <span style={{ color: "#ffd98a" }}>এই জেলা এখনো নীরব — প্রথম কণ্ঠের অপেক্ষায়</span>
            )}
            {(endangeredByDistrict.get(active.id) ?? 0) > 0 && (
              <span style={{ color: "#ffe066" }}>
                {" · "}✨ {bnNum(endangeredByDistrict.get(active.id) ?? 0)}টি বিপন্ন শব্দ
              </span>
            )}
          </div>
          {activeCount === 0 && (
            <button
              type="button"
              onClick={() => onSelect?.(active)}
              style={{
                marginTop: 10, width: "100%", padding: "9px 12px", borderRadius: 10,
                border: "none", cursor: "pointer", fontWeight: 700, fontSize: 15,
                background: "linear-gradient(135deg,#ffb02e,#f08c1a)", color: "#2a1602",
                boxShadow: "0 6px 18px rgba(240,140,26,.4)",
              }}
            >
              🪔 প্রথম কণ্ঠ দিন
            </button>
          )}
        </div>
      )}

      {/* legend + attribution */}
      <div style={{ padding: compact ? "0 12px 10px" : "2px 14px 12px" }}>
        {!compact && (
          <div
            className="flex flex-wrap items-center"
            style={{ gap: "6px 16px", fontSize: 12.5, color: "#c9d0f2", marginBottom: 6 }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <svg width="34" height="16" aria-hidden="true">
                <rect x="1" y="2" width="13" height="12" rx="3" fill="#f5b942" fillOpacity="0.42" stroke="rgba(201,208,242,.5)" />
                <rect x="19" y="2" width="13" height="12" rx="3" fill="#f5b942" fillOpacity="0.95" stroke="rgba(201,208,242,.5)" />
              </svg>
              গাঢ় রং = বেশি কণ্ঠ
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <svg width="16" height="16" aria-hidden="true">
                <rect x="1.5" y="2" width="13" height="12" rx="3" fill="#232a52" stroke="rgba(201,208,242,.55)" />
              </svg>
              নীরব জেলা — প্রথম কণ্ঠ বাকি
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span style={{ color: "#ffe066", textShadow: "0 0 8px #ffe066" }}>✦</span>
              বিপন্ন শব্দ (জোনাকি)
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span style={{ color: "#ffb02e" }}>★</span> রাজধানী ঢাকা
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <svg width="26" height="8" aria-hidden="true">
                <path d="M1 6 Q8 1 14 4 T25 3" fill="none" stroke="#8fd3f5" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              নদী
            </span>
            <span style={{ color: "#8b95c9" }}>জেলায় চাপ দিন · টেনে সরান · জুমে জেলার নাম</span>
          </div>
        )}
        <p style={{ fontSize: 10.5, color: "#79839f", margin: 0, lineHeight: 1.5 }}>
          জেলার সীমানা: geoBoundaries gbOpen ADM2 (উৎস: BBS / OCHA ROAP), CC BY 3.0 IGO — সরলীকৃত
        </p>
      </div>
    </div>
  );
}

function starPath(cx: number, cy: number, rOuter: number, rInner: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${i === 0 ? "M" : "L"}${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ") + " Z";
}

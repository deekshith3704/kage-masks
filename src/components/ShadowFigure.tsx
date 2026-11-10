"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { Mask } from "./masks-data";

/*
 * The try-on figure: a realistic head (rendered in Blender from the CC0 Human Base Meshes,
 * blender/render_head.py) in a black kimono. Coordinates are in container units (1000 x 1180).
 *
 * Layers, back to front:
 *   kimono  ->  mask (back copy: whatever lies beside the head goes behind it)
 *   ->  head  ->  mask (front copy, cut to the face and everything above the eyes)
 * so cords, ties and manes wrap behind the head while the face and horns sit on it.
 */
const CW = 1000, CH = 1180;
const HEAD = { x: 100, y: 0, w: 800, h: 1036 };            // head.webp placement
const NOSE = { x: HEAD.x + 0.5 * HEAD.w, y: HEAD.y + 0.42 * HEAD.h };
const FACE_W = 0.38 * HEAD.w;                               // cheek to cheek
const ABOVE_EYES = HEAD.y + 0.3 * HEAD.h;                   // everything above this is in front

// rounded, so the server and the browser print identical strings (no hydration mismatch)
const r4 = (n: number) => Math.round(n * 1e4) / 1e4;
const pct = (v: number, of: number) => `${r4((v / of) * 100)}%`;

function layout(m: Mask) {
  const w = FACE_W / m.fit.fw;
  const h = w / m.fit.ar;
  const left = NOSE.x - m.fit.fx * w;
  const top = NOSE.y - m.fit.fy * h;
  // front cut-out, in the mask element's own percentages
  const cx = ((NOSE.x - left) / w) * 100;
  const cy = ((NOSE.y - 0.16 * FACE_W - top) / h) * 100;
  const rx = ((FACE_W * 0.6) / w) * 100;
  const ry = ((FACE_W * 1.05) / h) * 100;
  const cut = ((ABOVE_EYES - top) / h) * 100;
  const front = `radial-gradient(ellipse ${r4(rx)}% ${r4(ry)}% at ${r4(cx)}% ${r4(cy)}%, #000 78%, transparent 100%), linear-gradient(to bottom, #000 ${r4(cut)}%, transparent ${r4(cut + 5)}%)`;
  return {
    box: { left: pct(left, CW), top: pct(top, CH), width: pct(w, CW), height: pct(h, CH) },
    front,
  };
}

type Props = { mask: Mask | null; className?: string; priority?: boolean };

export default function ShadowFigure({ mask, className = "", priority = false }: Props) {
  const [shown, setShown] = useState<{ cur: Mask | null; prev: Mask | null }>({ cur: mask, prev: null });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const u = useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    if (mask?.slug === shown.cur?.slug) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- start the swap animation
    setShown((s) => ({ cur: mask, prev: s.cur }));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown((s) => ({ ...s, prev: null })), 700);
  }, [mask, shown.cur?.slug]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const rim = mask?.accent ?? "#8b3dff";
  const stop = (o: number) => ({ stopColor: rim, stopOpacity: o, transition: "stop-color .7s" });

  const maskLayers = (m: Mask, phase: "in" | "out") => {
    const l = layout(m);
    const cls = phase === "in" ? "sf-mask-in" : "sf-mask-out";
    const img = (alt: string) => (
      <Image src={m.img} alt={alt} fill unoptimized priority={priority && phase === "in"} sizes="45vw" className="object-contain" />
    );
    return {
      back: (
        <div key={`b-${phase}-${m.slug}`} className={`${cls} pointer-events-none absolute`} style={l.box}>
          {img("")}
        </div>
      ),
      front: (
        <div
          key={`f-${phase}-${m.slug}`}
          className={`${cls} pointer-events-none absolute`}
          style={{ ...l.box, maskImage: l.front, WebkitMaskImage: l.front, filter: "drop-shadow(0 14px 14px rgba(0,0,0,.55))" }}
        >
          {img(phase === "in" ? `${m.name} mask, worn` : "")}
        </div>
      ),
    };
  };
  const cur = shown.cur ? maskLayers(shown.cur, "in") : null;
  const prev = shown.prev ? maskLayers(shown.prev, "out") : null;

  return (
    <div className={`relative aspect-[1000/1180] ${className}`}>
      {/* Kimono */}
      <svg viewBox={`0 0 ${CW} ${CH}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id={`${u}-silk`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#16101c" />
            <stop offset=".55" stopColor="#09070c" />
            <stop offset="1" stopColor="#040305" />
          </linearGradient>
          <linearGradient id={`${u}-rim`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" style={stop(0.95)} />
            <stop offset=".2" style={stop(0)} />
            <stop offset=".8" style={stop(0)} />
            <stop offset="1" style={stop(0.95)} />
          </linearGradient>
          <linearGradient id={`${u}-gold`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ecd09a" />
            <stop offset="1" stopColor="#8a6a32" />
          </linearGradient>
          <linearGradient id={`${u}-fade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset=".8" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </linearGradient>
          <mask id={`${u}-bottom`}>
            <rect width={CW} height={CH} fill={`url(#${u}-fade)`} />
          </mask>
          <filter id={`${u}-glow`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10" /></filter>
          <path id={`${u}-body`} d="M335 742 C262 772 165 792 92 832 C32 866 12 930 4 1000 L0 1180 L1000 1180 L996 1000 C988 930 968 866 908 832 C835 792 738 772 665 742 Z" />
        </defs>
        <g mask={`url(#${u}-bottom)`}>
          <use href={`#${u}-body`} fill={`url(#${u}-silk)`} />
          {/* collar band round the back of the neck */}
          <path d="M335 742 C405 716 595 716 665 742 L646 772 C590 754 410 754 354 772 Z" fill="#100b14" />
          {/* undershirt in the V */}
          <path d="M354 772 L500 1000 L646 772 C590 754 410 754 354 772 Z" fill="#0b080e" />
          {/* lapels, left over right, with gold and white edges */}
          <path d="M330 748 L500 1012 L540 962 L382 764 Z" fill="#130e18" />
          <path d="M670 748 L500 1012 L460 962 L618 764 Z" fill="#1a1420" />
          <path d="M382 764 L540 962 M618 764 L460 962" stroke={`url(#${u}-gold)`} strokeWidth="3" fill="none" opacity=".85" />
          <path d="M392 770 L520 932" stroke="#e8e0ee" strokeOpacity=".3" strokeWidth="2.5" fill="none" />
          {/* folds */}
          <path d="M230 830 C258 900 268 990 260 1120 M770 830 C742 900 732 990 740 1120 M340 860 C356 930 362 1020 356 1140" stroke="#fff" strokeOpacity=".04" strokeWidth="6" fill="none" />
          {/* crest */}
          <g transform="translate(742 930)" opacity=".6">
            <circle r="26" fill="none" stroke={`url(#${u}-gold)`} strokeWidth="2.4" />
            <text y="10" textAnchor="middle" fontSize="28" fill={`url(#${u}-gold)`} fontFamily="var(--nf-kanji)">影</text>
          </g>
          {/* rim light tinted by the worn mask */}
          <use href={`#${u}-body`} fill="none" stroke={`url(#${u}-rim)`} strokeWidth="12" filter={`url(#${u}-glow)`} opacity=".8" />
          <use href={`#${u}-body`} fill="none" stroke={`url(#${u}-rim)`} strokeWidth="2.5" />
        </g>
      </svg>

      {prev?.back}
      {cur?.back}

      {/* The head; its neck fades into the collar */}
      <div
        className="pointer-events-none absolute"
        style={{
          left: pct(HEAD.x, CW), top: pct(HEAD.y, CH), width: pct(HEAD.w, CW), height: pct(HEAD.h, CH),
          maskImage: "linear-gradient(to bottom, #000 66%, transparent 74%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 66%, transparent 74%)",
          filter: `brightness(.8) contrast(1.08) saturate(1.05) sepia(.12) drop-shadow(0 0 22px ${rim}55)`,
          transition: "filter .7s",
        }}
      >
        <Image src="/tryon/head.webp" alt={mask ? "" : "The KAGE samurai, bare-faced"} fill unoptimized priority={priority} sizes="45vw" className="object-contain" />
      </div>

      {prev?.front}
      {cur?.front}
    </div>
  );
}

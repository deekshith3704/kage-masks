"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FAMILIES, MASKS } from "./masks-data";
import SiteMenu from "./SiteMenu";

type Family = (typeof FAMILIES)[number]["id"];

/**
 * The Hall of Faces: every mask in its own lit niche on a dark wall.
 * The pointer is a lantern: light pools wherever it goes, and the niche under it wakes up.
 */
export default function HallOfFaces() {
  const [family, setFamily] = useState<Family>("all");
  const hall = useRef<HTMLElement>(null);

  // Lantern follows the pointer (eased); on touch it drifts on its own
  useEffect(() => {
    const el = hall.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(pointer: fine)").matches;
    let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, raf = 0;
    const onMove = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; };
    const loop = (t: number) => {
      if (!fine) { tx = innerWidth * (0.5 + 0.35 * Math.sin(t / 2600)); ty = innerHeight * (0.45 + 0.2 * Math.cos(t / 3100)); }
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      el.style.setProperty("--lx", `${x.toFixed(1)}px`);
      el.style.setProperty("--ly", `${y.toFixed(1)}px`);
      raf = requestAnimationFrame(loop);
    };
    if (!reduce) { addEventListener("pointermove", onMove); raf = requestAnimationFrame(loop); }
    return () => { removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);

  const markCollection = () => { try { sessionStorage.setItem("kage-from", "collection"); } catch {} };
  const shown = MASKS.filter((m) => family === "all" || m.family === family);

  return (
    <main ref={hall} className="hall relative min-h-svh overflow-x-clip bg-[#060408] text-bone">
      {/* Lantern light (fixed, follows the pointer) */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{ background: "radial-gradient(520px circle at var(--lx,50%) var(--ly,40%), rgba(212,175,106,.13), rgba(139,61,255,.06) 40%, transparent 70%)" }}
      />

      {/* Top bar */}
      <nav className="relative z-30 flex items-center justify-between px-6 py-6 md:px-14">
        <Link href="/" aria-label="KAGE home" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-bone/60 font-kanji text-xl transition-colors hover:border-gold hover:text-gold">影</span>
          <span className="font-display text-sm font-black tracking-[0.35em]">KAGE</span>
        </Link>
        <div className="flex items-center gap-6">
          <Link href="/" className="hidden h-11 items-center text-xs uppercase tracking-[0.35em] text-bone/70 transition-colors hover:text-gold sm:flex">← Home</Link>
          <button onClick={() => dispatchEvent(new Event("kage:menu"))} aria-label="Open menu" className="group flex h-11 w-11 flex-col items-end justify-center gap-[5px]">
            <span className="h-[2px] w-6 bg-bone" /><span className="h-[2px] w-4 bg-bone transition-all group-hover:w-6 group-hover:bg-gold" /><span className="h-[2px] w-6 bg-bone" />
          </button>
        </div>
      </nav>

      {/* Title */}
      <header className="relative z-10 mx-auto max-w-7xl px-6 pb-10 pt-10 md:px-14 md:pt-16">
        <p className="hall-rise text-[11px] uppercase tracking-[0.5em] text-gold">仮面の間 · The hall of faces</p>
        <h1 className="hall-rise mt-5 font-display text-[13vw] font-black leading-[0.86] tracking-tight md:text-[8.5rem]" style={{ animationDelay: ".1s" }}>
          Twelve <em className="font-medium text-gold">faces,</em>
          <br />one wall.
        </h1>
        <div className="hall-rise mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between" style={{ animationDelay: ".2s" }}>
          <p className="max-w-md text-base font-light leading-relaxed text-bone/65">
            Carry the lantern across the wall. Every mask is hand-carved, lacquered thirty times and made in a single numbered run.
          </p>
          <div role="tablist" aria-label="Filter by family" className="flex flex-wrap gap-2">
            {FAMILIES.map((f) => (
              <button
                key={f.id}
                role="tab"
                aria-selected={family === f.id}
                onClick={() => setFamily(f.id)}
                className={`h-11 rounded-full border px-5 text-xs uppercase tracking-[0.25em] transition-[color,background,border-color,scale] active:scale-95 ${family === f.id ? "border-gold bg-gold text-ink" : "border-bone/25 text-bone/70 hover:border-bone/70 hover:text-bone"}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* The wall */}
      <ul key={family} className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-5 px-6 pb-32 sm:grid-cols-2 md:px-14 lg:grid-cols-3 xl:grid-cols-4">
        {shown.map((m, i) => (
          <li key={m.slug} id={m.slug} className="hall-rise relative scroll-mt-24" style={{ animationDelay: `${0.05 + i * 0.06}s` }}>
            <Link
              href={`/masks/${m.slug}`}
              onClick={markCollection}
              className="niche group relative block aspect-[3/4] overflow-hidden rounded-t-[999px] rounded-b-xl border border-bone/10 bg-gradient-to-b from-[#120c18] to-[#08060b] transition-[translate,border-color] duration-500 hover:-translate-y-1 hover:border-gold/50 focus-visible:-translate-y-1 focus-visible:border-gold"
              style={{ ["--accent" as string]: m.accent }}
            >
              {/* Spotlight cone from the top of the niche */}
              <span aria-hidden className="niche-light absolute inset-x-0 top-0 h-full opacity-30 transition-opacity duration-700 group-hover:opacity-100" />
              {/* Big kanji, awakens on hover */}
              <span aria-hidden className="font-kanji absolute inset-x-0 top-[12%] text-center text-[7rem] leading-none text-transparent opacity-20 transition-[opacity,translate] duration-700 [-webkit-text-stroke:1px_var(--accent)] group-hover:-translate-y-2 group-hover:opacity-60">
                {m.kanji}
              </span>
              {/* The mask */}
              <span className="niche-float absolute inset-x-[12%] top-[11%] bottom-[28%]" style={{ animationDelay: `${-i * 0.7}s`, filter: "drop-shadow(0 30px 30px rgba(0,0,0,.8))" }}>
                <Image
                  src={m.img}
                  alt={`${m.name} mask`}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 80vw, 25vw"
                  className="object-contain brightness-[.55] saturate-[.7] transition-[filter,scale] duration-700 group-hover:scale-[1.04] group-hover:brightness-100 group-hover:saturate-100 group-focus-visible:brightness-100 group-focus-visible:saturate-100"
                />
              </span>
              {/* Shelf + label */}
              <span aria-hidden className="absolute inset-x-[14%] bottom-[19%] h-px bg-gradient-to-r from-transparent via-bone/20 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                <span>
                  <span className="block text-[10px] uppercase tracking-[0.3em]" style={{ color: m.accent }}>{m.id} · {m.type}</span>
                  <span className="mt-1 block font-display text-2xl font-bold leading-tight">{m.name}</span>
                </span>
                <span className="shrink-0 text-sm text-gold/80 transition-colors group-hover:text-gold">{m.price}</span>
              </span>
            </Link>
            <Link
              href={`/try-on#${m.slug}`}
              onClick={markCollection}
              aria-label={`Try on ${m.name}`}
              className="absolute right-4 top-4 flex h-11 items-center rounded-full border border-bone/20 bg-black/40 px-4 text-[10px] uppercase tracking-[0.25em] text-bone/70 backdrop-blur transition-[color,border-color,background,scale] hover:border-gold hover:bg-gold hover:text-ink active:scale-95"
            >
              Try on
            </Link>
          </li>
        ))}
      </ul>

      <SiteMenu />
    </main>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MASKS } from "./masks-data";
import ShadowFigure from "./ShadowFigure";
import SiteMenu from "./SiteMenu";

const N = MASKS.length;
const STEPS = N + 1; // step 0: his bare face, then one step per mask
type LenisLike = { scrollTo: (y: number, o: object) => void } | null | undefined;
const lenis = () => (window as Window & { lenis?: LenisLike }).lenis;

/**
 * The Fitting Room (its own page, /try-on). The samurai stands at the centre with the twelve masks
 * orbiting him. He starts bare-faced; each step of the scroll settles the next face onto him.
 * /try-on#kitsune opens straight onto that mask.
 */
export default function FittingRoom() {
  const wrap = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  const stepY = (s: number) => {
    const w = wrap.current!; const r = w.getBoundingClientRect();
    return scrollY + r.top + (r.height - innerHeight) * ((s + 0.5) / STEPS);
  };
  const scrollToY = (y: number, opts: object = { duration: 1 }) => {
    const l = lenis();
    if (l) l.scrollTo(y, { ...opts, force: true }); else scrollTo({ top: y, behavior: "smooth" });
  };

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const w = wrap.current;
      if (!w) return;
      const r = w.getBoundingClientRect();
      const p = Math.min(0.9999, Math.max(0, -r.top / (r.height - innerHeight)));
      setStep(Math.floor(p * STEPS));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);

    // Arriving from a mask's "Try it on" (/try-on#slug), or the hash changing while here
    const fromHash = (instant: boolean) => {
      const i = MASKS.findIndex((m) => `#${m.slug}` === location.hash);
      if (i < 0) return;
      const y = stepY(i + 1);
      const l = lenis();
      if (l) l.scrollTo(y, instant ? { immediate: true, force: true } : { duration: 1, force: true });
      else scrollTo({ top: y, behavior: instant ? "auto" : "smooth" });
    };
    const t = setTimeout(() => fromHash(true), 80);
    const onHash = () => fromHash(false);
    addEventListener("hashchange", onHash);

    return () => {
      clearTimeout(t);
      removeEventListener("scroll", on); removeEventListener("resize", on); removeEventListener("hashchange", onHash);
      cancelAnimationFrame(raf);
    };
  }, []);

  const active = step - 1;
  const m = active >= 0 ? MASKS[active] : null;
  const accent = m?.accent ?? "#8b3dff";

  return (
    <main className="bg-[#060408] text-bone">
      <div ref={wrap} className="relative" style={{ height: `${STEPS * 36 + 100}vh` }}>
        <section aria-labelledby="fitting-title" className="sticky top-0 h-svh w-full overflow-hidden">
          {/* Accent light behind the figure */}
          <div
            className="pointer-events-none absolute left-1/2 top-[54%] lg:left-[58%] h-[min(84vh,120vw)] w-[min(84vh,120vw)] -translate-x-1/2 -translate-y-1/2 rounded-full transition-[background] duration-700"
            style={{ background: `radial-gradient(circle, ${accent}3a 0%, ${accent}12 40%, transparent 68%)` }}
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black to-transparent" />

          {/* Top bar */}
          <nav className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-6 py-6 md:px-14">
            <Link href="/" aria-label="KAGE home" className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-bone/60 font-kanji text-xl transition-colors hover:border-gold hover:text-gold">影</span>
              <span className="hidden font-display text-sm font-black tracking-[0.35em] sm:inline">KAGE</span>
            </Link>
            <div className="flex items-center gap-6">
              <Link href="/masks" className="flex h-11 items-center text-xs uppercase tracking-[0.3em] text-bone/70 transition-colors hover:text-gold">All masks</Link>
              <button onClick={() => dispatchEvent(new Event("kage:menu"))} aria-label="Open menu" className="group flex h-11 w-11 flex-col items-end justify-center gap-[5px]">
                <span className="h-[2px] w-6 bg-bone" /><span className="h-[2px] w-4 bg-bone transition-all group-hover:w-6 group-hover:bg-gold" /><span className="h-[2px] w-6 bg-bone" />
              </button>
            </div>
          </nav>

          {/* Orbit of masks */}
          <div className="pointer-events-none absolute left-1/2 top-[54%] h-0 w-0 lg:left-[58%]">
            {MASKS.map((mask, i) => {
              const slot = active >= 0 ? (i - active + N) % N : i;
              const angle = -90 + slot * (360 / N);
              const rad = (angle * Math.PI) / 180;
              const worn = i === active;
              return (
                <button
                  key={mask.slug}
                  onClick={() => scrollToY(stepY(i + 1))}
                  aria-label={`Try on ${mask.name}`}
                  aria-pressed={worn}
                  className="pointer-events-auto absolute flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center transition-[left,top,opacity,scale] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] hover:scale-110 md:h-20 md:w-20"
                  style={{
                    left: `calc(${Math.cos(rad).toFixed(4)} * min(38vw, 46vh))`,
                    top: `calc(${Math.sin(rad).toFixed(4)} * min(40vh, 52vw))`,
                    opacity: worn ? 0 : 0.6,
                  }}
                  tabIndex={worn ? -1 : 0}
                >
                  <span className="relative block h-full w-full">
                    <Image src={mask.img} alt="" fill unoptimized sizes="80px" className="object-contain" />
                  </span>
                </button>
              );
            })}
          </div>

          {/* The samurai */}
          <div className="absolute left-1/2 top-[56%] w-[min(50vh,74vw)] -translate-x-1/2 -translate-y-1/2 lg:left-[58%]">
            <ShadowFigure mask={m} priority />
          </div>

          {/* Copy */}
          <div className="absolute left-6 top-24 z-10 max-w-[17rem] md:left-14 md:top-28">
            <p className="text-[11px] uppercase tracking-[0.45em] text-gold">試着 · The fitting room</p>
            <h1 id="fitting-title" className="mt-3 font-display text-3xl font-black leading-[0.95] md:text-5xl">
              Wear the <em className="font-medium text-gold">shadow.</em>
            </h1>
            <p className="mt-4 hidden text-sm font-light leading-relaxed text-bone/60 md:block">
              Scroll and each face settles onto him, or pick one from the ring.
            </p>
          </div>

          <div className="absolute bottom-6 left-6 right-6 z-10 flex items-end justify-between gap-6 md:bottom-10 md:left-14 md:right-14">
            {m ? (
              <div key={m.slug} className="anim-rise">
                <p className="text-[11px] uppercase tracking-[0.35em]" style={{ color: m.accent }}>{m.id} · {m.type}</p>
                <p className="mt-1 font-display text-3xl font-bold md:text-5xl">{m.name}</p>
                <div className="mt-3 flex items-center gap-4">
                  <span className="text-sm text-gold">{m.price}</span>
                  <Link href={`/masks/${m.slug}`} className="flex h-11 items-center rounded-full border border-bone/40 px-5 text-[11px] uppercase tracking-[0.25em] transition-[color,background,border-color,scale] hover:border-gold hover:bg-gold hover:text-ink active:scale-95">
                    View mask
                  </Link>
                </div>
              </div>
            ) : (
              <div key="bare" className="anim-rise">
                <p className="text-[11px] uppercase tracking-[0.35em] text-bone/50">00 · Bare face</p>
                <p className="mt-1 font-display text-3xl font-bold md:text-5xl">Choose a face</p>
                <p className="mt-2 text-sm font-light text-bone/60">Scroll down to begin.</p>
              </div>
            )}
            <p className="hidden shrink-0 font-display text-sm tabular-nums text-bone/50 sm:block">
              <span className="text-bone">{String(Math.max(0, active + 1)).padStart(2, "0")}</span> / {N}
            </p>
          </div>
        </section>
      </div>

      {/* After the last face */}
      <section className="relative px-6 py-24 text-center md:py-32">
        <p className="text-[11px] uppercase tracking-[0.45em] text-gold">Twelve faces, tried</p>
        <h2 className="mx-auto mt-4 max-w-2xl font-display text-4xl font-black leading-tight md:text-6xl">Found the one you keep in the dark?</h2>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link href="/masks" className="flex h-12 items-center rounded-full bg-gold px-7 text-xs font-semibold uppercase tracking-[0.25em] text-ink transition-[background,scale] hover:bg-bone active:scale-95">See all masks</Link>
          <button onClick={() => scrollToY(stepY(0), { duration: 1.6 })} className="flex h-12 items-center rounded-full border border-bone/40 px-7 text-xs uppercase tracking-[0.25em] transition-[color,border-color,scale] hover:border-gold hover:text-gold active:scale-95">Try them again</button>
        </div>
      </section>

      <SiteMenu />
    </main>
  );
}

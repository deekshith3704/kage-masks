"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MASKS } from "./masks-data";

/**
 * Pinned horizontal gallery: vertical scroll drives the track sideways.
 * Each card scales, turns in 3D and sharpens as it reaches the centre.
 */
export default function MasksGallery() {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const nav = useRef<{ goTo: (i: number) => void; skip: (dir: 1 | -1) => void } | null>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const w = wrap.current, t = track.current;
      if (!w || !t) return;
      const r = w.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      const max = t.scrollWidth - innerWidth;
      t.style.transform = `translate3d(${-p * max}px,0,0)`;
      w.style.setProperty("--p", p.toFixed(4));

      const cx = innerWidth / 2;
      let best = 0, bestD = Infinity;
      cards.current.forEach((c, i) => {
        if (!c) return;
        const b = c.getBoundingClientRect();
        const d = (b.left + b.width / 2 - cx) / innerWidth; // -1 … 1
        const a = Math.min(1, Math.abs(d) * 1.6);
        const img = c.querySelector<HTMLElement>("[data-mask]");
        if (img) {
          img.style.transform = `perspective(1200px) rotateY(${d * -55}deg) scale(${1 - a * 0.38}) translateY(${a * 40}px)`;
          img.style.filter = `blur(${a * 5}px) brightness(${1 - a * 0.55})`;
        }
        const info = c.querySelector<HTMLElement>("[data-info]");
        if (info) {
          info.style.opacity = String(1 - a * 1.8);
          info.style.transform = `translateY(${a * 50}px)`;
        }
        if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
      });
      setActive(best);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);

  // One gesture = one mask. While the gallery is pinned, a wheel flick, swipe or arrow key
  // glides exactly to the next/previous mask; at either end, scrolling continues normally.
  useEffect(() => {
    const N = MASKS.length;
    let busy = false, lastWheel = 0, lastStep = 0, touchY: number | null = null;

    const geometry = () => {
      const w = wrap.current!;
      const r = w.getBoundingClientRect();
      const span = r.height - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / span));
      return { r, span, top: scrollY + r.top, index: Math.round(p * (N - 1)) };
    };
    const pinned = () => {
      const { r } = geometry();
      return r.top <= 2 && r.bottom >= innerHeight - 2;
    };
    const goTo = (i: number) => {
      const { span, top } = geometry();
      const y = top + (span * i) / (N - 1);
      busy = true; lastStep = performance.now();
      const lenis = (window as Window & { lenis?: { scrollTo: (y: number, o: object) => void } | null }).lenis;
      const done = () => { busy = false; };
      if (lenis) lenis.scrollTo(y, { duration: 0.9, easing: (t: number) => 1 - Math.pow(1 - t, 3), lock: true, force: true, onComplete: done });
      else { scrollTo({ top: y, behavior: "smooth" }); setTimeout(done, 700); }
    };
    // Leave the gallery entirely: to the section after it, or back above it
    const skip = (dir: 1 | -1) => {
      const w = wrap.current!;
      const target = dir > 0 ? w.nextElementSibling : w.previousElementSibling;
      if (!target) return;
      const r = target.getBoundingClientRect();
      const y = dir > 0 ? scrollY + r.top : scrollY + r.bottom - innerHeight;
      const lenis = (window as Window & { lenis?: { scrollTo: (y: number, o: object) => void } | null }).lenis;
      if (lenis) lenis.scrollTo(y, { duration: 1.2, force: true });
      else scrollTo({ top: y, behavior: "smooth" });
    };
    nav.current = { goTo, skip };

    // Coming back from a mask page lands on the same mask: /#masks-5
    const fromHash = /^#masks-(\d+)$/.exec(location.hash);
    if (fromHash) {
      const i = Math.min(N - 1, Math.max(0, Number(fromHash[1]) - 1));
      setTimeout(() => {
        const { span, top } = geometry();
        const y = top + (span * i) / (N - 1);
        const lenis = (window as Window & { lenis?: { scrollTo: (y: number, o: object) => void } | null }).lenis;
        if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
        history.replaceState(null, "", location.pathname);
      }, 60);
    }

    // returns true when the gallery consumed the step
    const step = (dir: 1 | -1) => {
      if (!pinned()) return false;
      const { index } = geometry();
      const next = index + dir;
      if (next < 0 || next > N - 1) return false; // let the page scroll out of the gallery
      goTo(next);
      return true;
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 2 || !pinned()) return;
      const now = performance.now();
      const newGesture = now - lastWheel > 180 || now - lastStep > 900;
      lastWheel = now;
      const { index } = geometry();
      const dir = e.deltaY > 0 ? 1 : -1;
      const leaving = (dir > 0 && index >= N - 1) || (dir < 0 && index <= 0);
      if (leaving && !busy) return;
      e.preventDefault(); e.stopPropagation();
      if (!busy && newGesture) step(dir);
    };
    const onTouchStart = (e: TouchEvent) => { touchY = e.touches[0].clientY; };
    const onTouchMove = (e: TouchEvent) => {
      if (touchY === null || !pinned()) return;
      const dy = touchY - e.touches[0].clientY;
      const { index } = geometry();
      const leaving = (dy > 0 && index >= N - 1) || (dy < 0 && index <= 0);
      if (!leaving || busy) e.preventDefault();
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (touchY === null) return;
      const dy = touchY - e.changedTouches[0].clientY;
      touchY = null;
      if (Math.abs(dy) > 40 && !busy) step(dy > 0 ? 1 : -1);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "Home" || e.key === "End") && pinned()) { e.preventDefault(); skip(e.key === "End" ? 1 : -1); return; }
      const map: Record<string, 1 | -1> = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 };
      const dir = map[e.key];
      if (dir && !busy && step(dir)) e.preventDefault();
    };

    // Capture on document runs before Lenis' window listener, so we can take over the wheel.
    document.addEventListener("wheel", onWheel, { passive: false, capture: true });
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    document.addEventListener("touchend", onTouchEnd, { passive: true });
    addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("wheel", onWheel, { capture: true });
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onTouchEnd);
      removeEventListener("keydown", onKey);
    };
  }, []);

  const m = MASKS[active];
  const markHome = () => { try { sessionStorage.setItem("kage-from", "home"); } catch {} };

  return (
    <div ref={wrap} id="masks" className="relative" style={{ height: `${MASKS.length * 75}vh` }}>
      <section className="sticky top-0 h-svh w-full overflow-hidden bg-[#07050a]">
        {/* Accent-coloured sun that changes per mask */}
        <div
          className="absolute left-1/2 top-[46%] h-[min(62vh,95vw)] w-[min(62vh,95vw)] -translate-x-1/2 -translate-y-1/2 rounded-full transition-[background,box-shadow] duration-700"
          style={{ background: `radial-gradient(circle at 50% 40%, ${m.accent}cc, ${m.accent}33 55%, transparent 72%)`, boxShadow: `0 0 200px ${m.accent}55` }}
        />

        {/* Torii silhouette */}
        <svg viewBox="0 0 400 300" className="absolute bottom-0 left-1/2 w-[110vw] max-w-[1500px] -translate-x-1/2 opacity-[0.35]" fill="#000">
          <path d="M10 40 Q200 8 390 40 L390 58 Q200 30 10 58Z" />
          <rect x="30" y="68" width="340" height="14" />
          <rect x="70" y="50" width="22" height="250" />
          <rect x="308" y="50" width="22" height="250" />
          <rect x="190" y="66" width="20" height="30" />
        </svg>

        {/* Giant vertical kanji of the active mask */}
        <div className="pointer-events-none absolute right-[4vw] top-1/2 z-0 -translate-y-1/2">
          <p
            key={m.kanji}
            className="font-kanji anim-rise leading-none text-transparent"
            style={{ writingMode: "vertical-rl", fontSize: "clamp(60px, 15vh, 180px)", opacity: .6, WebkitTextStroke: `1.5px ${m.accent}` }}
          >
            {m.kanji}
          </p>
        </div>

        {/* Header */}
        <div className="absolute left-6 top-20 z-20 md:left-14 md:top-24">
          <p className="text-[11px] uppercase tracking-[0.4em] text-gold">仮面 · The Collection</p>
          <h2 className="mt-2 font-display text-2xl font-black leading-[0.95] tracking-tight text-bone md:text-4xl">TWELVE FACES<br />OF SHADOW</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/masks" className="inline-flex h-11 items-center rounded-full bg-gold px-5 text-[11px] font-semibold uppercase tracking-[0.25em] text-ink transition-[background,scale] hover:bg-bone active:scale-95">All 12 masks →</Link>
            <Link href="/try-on" className="inline-flex h-11 items-center rounded-full border border-gold/60 px-5 text-[11px] uppercase tracking-[0.25em] text-gold transition-[color,background,scale] hover:bg-gold hover:text-ink active:scale-95">Try them on</Link>
          </div>
        </div>

        {/* Counter + progress */}
        <div className="absolute bottom-6 left-6 z-20 flex items-center gap-5 md:left-14">
          <span className="font-display text-3xl md:text-5xl font-black text-bone tabular-nums">{m.id}</span>
          <div className="hidden h-px w-40 bg-bone/20 sm:block">
            <div className="h-px bg-gold" style={{ width: "calc(var(--p,0) * 100%)" }} />
          </div>
          <span className="text-sm text-bone/50"><span className="sm:hidden">/ </span>{String(MASKS.length).padStart(2, "0")}</span>
        </div>

        {/* Jump rail: any mask in one click */}
        <nav aria-label="Jump to a mask" className="absolute left-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-1 md:left-14 lg:flex">
          {MASKS.map((mask, i) => (
            <button
              key={mask.slug}
              onClick={() => nav.current?.goTo(i)}
              aria-label={`Go to ${mask.name}`}
              aria-current={i === active ? "true" : undefined}
              className="group flex h-6 items-center gap-3 text-left"
            >
              <span className={`h-px transition-all duration-500 ${i === active ? "w-10 bg-gold" : "w-4 bg-bone/30 group-hover:w-7 group-hover:bg-bone/70"}`} />
              <span className={`font-display text-[10px] font-bold tabular-nums tracking-[0.2em] transition-colors ${i === active ? "text-gold" : "text-bone/35 group-hover:text-bone"}`}>
                {mask.id}
                <span className={`ml-2 uppercase transition-opacity ${i === active ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>{mask.name}</span>
              </span>
            </button>
          ))}
        </nav>

        {/* Skip out of the gallery, either way */}
        <div className="absolute bottom-5 right-6 z-20 flex items-center gap-2 md:right-14">
          <button
            onClick={() => nav.current?.skip(-1)}
            aria-label="Back up, above the collection"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-bone/30 text-bone/70 transition-[color,border-color,scale] hover:border-gold hover:text-gold active:scale-95"
          >
            ↑
          </button>
          <button
            onClick={() => nav.current?.skip(1)}
            className="flex h-11 items-center gap-3 rounded-full border border-bone/30 px-5 text-[11px] uppercase tracking-[0.3em] text-bone/80 transition-[color,border-color,background,scale] hover:border-gold hover:bg-gold hover:text-ink active:scale-95"
          >
            Skip<span className="hidden sm:inline"> collection</span> <span aria-hidden>↓</span>
          </button>
        </div>

        {/* Track */}
        <div ref={track} className="absolute inset-y-0 left-0 z-10 flex items-center will-change-transform [--pad:7vw] md:[--pad:30vw]" style={{ paddingLeft: "var(--pad)", paddingRight: "var(--pad)" }}>
          {MASKS.map((mask, i) => (
            <div key={mask.id} ref={(el) => { cards.current[i] = el; }} className="relative flex h-full w-[86vw] md:w-[40vw] md:min-w-[300px] shrink-0 pt-40 pb-20 md:pb-6 md:pt-28 flex-col items-center justify-center">
              <Link href={`/masks/${mask.slug}`} onClick={markHome} aria-label={`View ${mask.name}`} data-mask className="relative block h-[34vh] md:h-[46vh] w-full will-change-transform" style={{ transformStyle: "preserve-3d" }}>
                <Image src={mask.img} alt={`${mask.name} mask`} fill unoptimized className="object-contain transition-[scale] duration-500 hover:scale-[1.04]" style={{ filter: "drop-shadow(0 40px 40px rgba(0,0,0,.8))" }} />
              </Link>
              <div data-info className="mt-4 text-center">
                <p className="text-[11px] uppercase tracking-[0.35em]" style={{ color: mask.accent }}>{mask.type}</p>
                <h3 className="mt-1 font-display text-3xl font-black uppercase text-bone md:text-4xl">{mask.name}</h3>
                <p className="mx-auto mt-2 max-w-[340px] text-sm font-light leading-relaxed text-bone/70">{mask.lore}</p>
                <div className="mt-4 flex items-center justify-center gap-5">
                  <span className="font-display font-bold text-gold">{mask.price}</span>
                  <Link href={`/masks/${mask.slug}`} onClick={markHome} className="rounded-full border border-bone/60 px-5 py-1.5 text-xs uppercase tracking-widest transition-colors hover:border-gold hover:bg-gold hover:text-ink">Discover</Link>
                  <Link href={`/try-on#${mask.slug}`} onClick={markHome} className="rounded-full border border-gold/60 px-5 py-1.5 text-xs uppercase tracking-widest text-gold transition-colors hover:bg-gold hover:text-ink">Try on</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

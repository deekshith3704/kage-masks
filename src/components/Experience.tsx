"use client";

import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";

/** Site-wide premium layer: intro loader, smooth scroll, custom cursor, scroll progress. */
export default function Experience({ intro = true }: { intro?: boolean } = {}) {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(!intro); // pages without the intro never render the loader
  const bar = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  // Loader counter
  useEffect(() => {
    // Play the intro once per visit; coming back from a mask page goes straight to its anchor.
    let seen = false;
    try { seen = sessionStorage.getItem("kage-intro") === "1"; sessionStorage.setItem("kage-intro", "1"); } catch {}
    if (seen || !intro) {
      document.documentElement.classList.add("loaded");
      const id = location.hash;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- skip the loader immediately
      setGone(true);
      if (id.length > 1) requestAnimationFrame(() => document.querySelector(id)?.scrollIntoView());
      return;
    }
    document.documentElement.style.overflow = "hidden";
    scrollTo(0, 0);
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 1800);
      setCount(Math.round((1 - Math.pow(1 - k, 3)) * 100));
      if (k < 1) raf = requestAnimationFrame(tick);
      else {
        setTimeout(() => { setDone(true); document.documentElement.style.overflow = ""; document.documentElement.classList.add("loaded"); }, 250);
        setTimeout(() => setGone(true), 1600);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [intro]);

  // Smooth scroll + progress bar
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduce ? null : new Lenis({ lerp: 0.09, smoothWheel: true });
    // Shared so sections (e.g. the mask gallery) can glide to exact positions
    (window as Window & { lenis?: Lenis | null }).lenis = lenis;
    let raf = 0;
    const loop = (t: number) => {
      lenis?.raf(t);
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    // Anchor links go through Lenis so they glide too
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a[href^='#']") as HTMLAnchorElement | null;
      if (!a || !lenis) return;
      const id = a.getAttribute("href")!;
      if (id.length < 2) return;
      e.preventDefault();
      lenis.start();
      lenis.scrollTo(id, { duration: 1.6, force: true });
    };
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(raf); lenis?.destroy(); document.removeEventListener("click", onClick);
      delete (window as Window & { lenis?: Lenis | null }).lenis;
    };
  }, []);

  // Custom cursor (mouse/trackpad only)
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf = 0;
    const move = (e: MouseEvent) => {
      x = e.clientX; y = e.clientY;
      const hot = !!(e.target as HTMLElement).closest("a,button,input");
      ring.current?.classList.toggle("is-hot", hot);
    };
    const loop = () => {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    addEventListener("mousemove", move);
    raf = requestAnimationFrame(loop);
    return () => { removeEventListener("mousemove", move); cancelAnimationFrame(raf); document.documentElement.classList.remove("has-cursor"); };
  }, []);

  return (
    <>
      {/* Scroll progress */}
      <div ref={bar} className="fixed left-0 top-0 z-[90] h-[2px] w-full origin-left bg-gradient-to-r from-violet via-gold to-[#e0283a]" style={{ transform: "scaleX(0)" }} />

      {/* Cursor */}
      <div ref={dot} className="cursor-dot pointer-events-none fixed left-0 top-0 z-[100] hidden" />
      <div ref={ring} className="cursor-ring pointer-events-none fixed left-0 top-0 z-[100] hidden" />

      {/* Loader: two shoji panels slide apart */}
      {!gone && (
        <div className="fixed inset-0 z-[200]" aria-hidden>
          <div className={`absolute inset-y-0 left-0 w-1/2 bg-[#07050a] transition-transform duration-[1200ms] ease-[cubic-bezier(.76,0,.24,1)] ${done ? "-translate-x-full" : ""}`} />
          <div className={`absolute inset-y-0 right-0 w-1/2 bg-[#07050a] transition-transform duration-[1200ms] ease-[cubic-bezier(.76,0,.24,1)] ${done ? "translate-x-full" : ""}`} />
          <div className={`absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-500 ${done ? "opacity-0" : ""}`}>
            <span
              className="font-kanji text-[120px] leading-none text-transparent md:text-[180px]"
              style={{
                WebkitTextStroke: "1.5px #d4af6a",
                backgroundImage: "linear-gradient(0deg, #d4af6a 50%, transparent 50%)",
                backgroundSize: "100% 200%",
                backgroundPosition: `0 ${100 - count}%`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
              }}
            >
              影
            </span>
            <span className="mt-6 font-display text-xs font-bold tracking-[0.6em] text-bone/60 tabular-nums">{String(count).padStart(3, "0")}</span>
          </div>
        </div>
      )}
    </>
  );
}

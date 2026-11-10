"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import type { Mask } from "./masks-data";
import SiteMenu from "./SiteMenu";

// Deterministic embers (no Math.random → no hydration mismatch)
const EMBERS = Array.from({ length: 18 }, (_, i) => ({
  left: 18 + ((i * 41) % 64),
  delay: (i * 0.9) % 9,
  dur: 7 + ((i * 5) % 6),
  size: 2 + (i % 3),
}));

type Props = { mask: Mask; prev: Mask; next: Mask; total: number };

export default function MaskDetail({ mask, prev, next, total }: Props) {
  const stage = useRef<HTMLElement>(null);
  const router = useRouter();

  // Mouse tilt, eased, written to CSS vars
  useEffect(() => {
    const el = stage.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
    };
    const loop = () => {
      x += (tx - x) * 0.07; y += (ty - y) * 0.07;
      el.style.setProperty("--tx", x.toFixed(4));
      el.style.setProperty("--ty", y.toFixed(4));
      raf = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", onMove);
    raf = requestAnimationFrame(loop);
    return () => { removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);

  // ← / → move through the collection
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") router.push(`/masks/${next.slug}`);
      if (e.key === "ArrowLeft") router.push(`/masks/${prev.slug}`);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [router, next.slug, prev.slug]);

  return (
    <main
      ref={stage}
      className="relative h-svh min-h-[640px] w-full overflow-hidden bg-[#07050a] text-bone"
      style={{ ["--accent" as string]: mask.accent }}
    >
      {/* Accent glow + floor light */}
      <div
        className="pointer-events-none absolute left-1/2 top-[44%] h-[min(78vh,110vw)] w-[min(78vh,110vw)] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: `radial-gradient(circle, ${mask.accent}66 0%, ${mask.accent}1f 45%, transparent 70%)` }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />

      {/* Grain */}
      <div
        className="pointer-events-none absolute inset-0 z-40 opacity-[0.07] mix-blend-overlay"
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }}
      />

      {/* Giant outline kanji */}
      <div className="detail-fade pointer-events-none absolute inset-0" aria-hidden>
      <p
        className="font-kanji pointer-events-none absolute right-[3vw] top-1/2 select-none leading-none text-transparent"
        style={{
          writingMode: "vertical-rl",
          fontSize: "clamp(90px, 22vh, 240px)",
          WebkitTextStroke: `1.5px ${mask.accent}`,
          opacity: 0.45,
          transform: "translate3d(calc(var(--tx,0) * -24px), calc(-50% + var(--ty,0) * -24px), 0)",
        }}
      >
        {mask.kanji}
      </p>
      </div>

      {/* Embers */}
      <div className="pointer-events-none absolute inset-0 z-10">
        {EMBERS.map((e, i) => (
          <span
            key={i}
            className="ember absolute bottom-[-4%] rounded-full"
            style={{ left: `${e.left}%`, width: e.size, height: e.size, background: mask.accent, boxShadow: `0 0 8px ${mask.accent}`, animationDelay: `${e.delay}s`, animationDuration: `${e.dur}s` }}
          />
        ))}
      </div>

      {/* Top bar */}
      <nav className="absolute inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-6 md:px-14">
        <Link href="/" aria-label="KAGE home" className="flex h-11 w-11 items-center justify-center rounded-full border border-bone/70 font-kanji text-xl transition-colors hover:border-gold hover:text-gold">影</Link>
        <Link
          href={`/#masks-${Number(mask.id)}`}
          onClick={(e) => {
            // Return to wherever the visitor came from, on this same mask
            let from: string | null = null;
            try { from = sessionStorage.getItem("kage-from"); } catch {}
            if (from === "collection") { e.preventDefault(); router.push(`/masks#${mask.slug}`); }
          }}
          className="flex h-11 items-center text-xs uppercase tracking-[0.35em] text-bone/70 transition-colors hover:text-gold"
        >
          ← Back to the masks
        </Link>
        <div className="flex items-center gap-6">
          <span className="hidden font-display text-sm font-bold tabular-nums text-bone/60 sm:inline">
            <span className="text-bone">{mask.id}</span> / {String(total).padStart(2, "0")}
          </span>
          <button onClick={() => dispatchEvent(new Event("kage:menu"))} aria-label="Open menu" className="group flex h-11 w-11 flex-col items-end justify-center gap-[5px]">
            <span className="h-[2px] w-6 bg-bone" /><span className="h-[2px] w-4 bg-bone transition-all group-hover:w-6 group-hover:bg-gold" /><span className="h-[2px] w-6 bg-bone" />
          </button>
        </div>
      </nav>

      {/* Floating mask */}
      <div className="absolute inset-x-0 top-[9%] bottom-[37%] z-20 flex items-center justify-center md:top-[9%] md:bottom-[13%]" style={{ perspective: "1200px" }}>
        <div className="detail-in relative h-full w-[min(86vw,540px)] md:translate-x-[9vw] xl:translate-x-[4vw]">
          <div
            className="relative h-full w-full will-change-transform"
            style={{ transform: "rotateY(calc(var(--tx,0) * 22deg)) rotateX(calc(var(--ty,0) * -14deg))", transformStyle: "preserve-3d" }}
          >
            <div className="mask-float relative h-full w-full">
                <Image
                  src={mask.img}
                  alt={`${mask.name} mask`}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 768px) 86vw, 560px"
                  className="detail-in object-contain"
                  style={{ filter: `drop-shadow(0 0 30px ${mask.accent}55) drop-shadow(0 50px 50px rgba(0,0,0,.75))` }}
                />
            </div>
          </div>
          {/* Floor shadow breathes with the float */}
          <div className="mask-shadow absolute -bottom-6 left-1/2 h-6 w-1/2 rounded-[50%] bg-black/70 blur-xl" />
        </div>
      </div>

      {/* Info */}
      <div className="absolute inset-x-6 bottom-24 z-30 text-center md:inset-x-auto md:bottom-16 md:left-14 md:max-w-sm md:text-left">
        <p className="detail-rise text-[11px] uppercase tracking-[0.4em]" style={{ color: mask.accent, animationDelay: ".25s" }}>{mask.type}</p>
        <h1 className="detail-rise mt-2 font-display text-5xl font-black uppercase leading-[0.9] md:text-7xl" style={{ animationDelay: ".35s" }}>{mask.name}</h1>
        <p className="detail-rise mx-auto mt-3 max-w-xs text-sm font-light leading-relaxed text-bone/70 md:mx-0" style={{ animationDelay: ".45s" }}>{mask.lore}</p>
        <div className="detail-rise mt-5 flex flex-wrap items-center justify-center gap-3 md:justify-start" style={{ animationDelay: ".55s" }}>
          <span className="mr-2 font-display text-lg font-bold text-gold">{mask.price}</span>
          <Link
            href={`/try-on#${mask.slug}`}
            className="rounded-full border border-gold/70 px-6 py-2.5 text-xs uppercase tracking-widest text-gold transition-[color,background,border-color,scale] hover:bg-gold hover:text-ink active:scale-95"
          >
            Try it on
          </Link>
          {/* Opens an email to the atelier. Swap the address for the real one before launch. */}
          <a
            href={`mailto:atelier@kage.example?subject=${encodeURIComponent(`Reserve ${mask.name} (${mask.id})`)}`}
            className="rounded-full border border-bone/70 px-6 py-2.5 text-xs uppercase tracking-widest transition-[color,background,border-color,scale] hover:border-gold hover:bg-gold hover:text-ink active:scale-95"
          >
            Reserve this mask
          </a>
        </div>
      </div>

      {/* Prev / next */}
      <div className="absolute inset-x-6 bottom-6 z-30 flex items-center justify-between text-xs uppercase tracking-[0.25em] md:inset-x-auto md:bottom-16 md:right-14 md:gap-10">
        <Link href={`/masks/${prev.slug}`} className="group flex items-center gap-3 text-bone/60 transition-colors hover:text-bone">
          <span className="transition-transform group-hover:-translate-x-1">←</span>
          <span>{prev.name}</span>
        </Link>
        <Link href={`/masks/${next.slug}`} className="group flex items-center gap-3 text-bone/60 transition-colors hover:text-bone">
          <span>{next.name}</span>
          <span className="transition-transform group-hover:translate-x-1">→</span>
        </Link>
      </div>
      <SiteMenu />
    </main>
  );
}

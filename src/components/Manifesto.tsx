"use client";

import { useEffect, useRef } from "react";

const LINE = "Every face hides another. We carve the one you keep in the dark, lacquer it thirty times, and seal its cracks in gold.";
const WORDS = LINE.split(" ");
const GOLD = new Set(["another.", "dark,", "gold."]);

const FACTS = [
  { n: "12", unit: "faces", d: "Oni, kitsune, Noh and samurai, each made in a single numbered run." },
  { n: "40", unit: "days", d: "From a block of hinoki cypress to a finished, blessed mask." },
  { n: "30", unit: "coats", d: "Of urushi lacquer, each cured slowly before the next is laid." },
];

/** Brand statement: words light up one by one as the section passes through the screen. */
export default function Manifesto() {
  const ref = useRef<HTMLElement>(null);
  const words = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      words.current.forEach((w) => w?.style.setProperty("opacity", "1"));
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      // 0 when the section's top reaches 85% of the screen, 1 when it's 15% from the top
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (innerHeight * 0.7)));
      const lit = p * WORDS.length;
      words.current.forEach((w, i) => w?.style.setProperty("opacity", String(0.14 + 0.86 * Math.min(1, Math.max(0, lit - i)))));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={ref} aria-labelledby="manifesto-title" className="relative overflow-hidden bg-[#07050a] px-6 py-28 md:px-14 md:py-40">
      <p className="font-kanji pointer-events-none absolute -left-6 top-10 select-none text-[34vw] leading-none text-white/[0.025] md:text-[22vw]" aria-hidden>影</p>
      <div className="relative mx-auto max-w-6xl">
        <p id="manifesto-title" className="text-[11px] uppercase tracking-[0.5em] text-gold">影 · The house of shadow</p>
        <p className="mt-8 font-display text-[9vw] font-black leading-[1.02] tracking-tight text-bone md:text-[5.2vw] xl:text-7xl">
          {WORDS.map((w, i) => (
            <span
              key={i}
              ref={(el) => { words.current[i] = el; }}
              className={`inline-block transition-opacity duration-300 ${GOLD.has(w) ? "text-gold" : ""}`}
              style={{ opacity: 0.14 }}
            >
              {w}&nbsp;
            </span>
          ))}
        </p>

        <dl className="mt-20 grid gap-10 border-t border-bone/10 pt-10 sm:grid-cols-3 md:mt-28">
          {FACTS.map((f) => (
            <div key={f.unit}>
              <dt className="flex items-baseline gap-2">
                <span className="font-display text-6xl font-black text-bone md:text-7xl">{f.n}</span>
                <span className="text-xs uppercase tracking-[0.35em] text-gold">{f.unit}</span>
              </dt>
              <dd className="mt-3 max-w-xs text-sm font-light leading-relaxed text-bone/60">{f.d}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

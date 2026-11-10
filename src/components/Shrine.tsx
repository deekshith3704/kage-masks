"use client";

import { useEffect, useRef } from "react";
import Reveal from "./Reveal";
import ToriiSequence from "./ToriiSequence";

// Deterministic petals (no Math.random → no hydration mismatch)
const PETALS = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i * 1.3) % 12,
  dur: 10 + ((i * 7) % 9),
  size: 8 + ((i * 5) % 10),
  drift: ((i % 5) - 2) * 40,
}));

const LORE = [
  { k: "能", t: "Noh Theatre", d: "Since the 14th century, carved masks let a single actor become gods, ghosts and demons on the Noh stage." },
  { k: "鬼", t: "The Oni", d: "Horned ogres of folklore. Feared, yet also hung over doorways to frighten away worse evils." },
  { k: "狐", t: "Kitsune", d: "Fox spirits who serve Inari. Their masks are worn at shrine festivals across Japan to this day." },
  { k: "金継", t: "Kintsugi", d: "Breaks are mended with gold, not hidden. Every KAGE mask carries this philosophy in its seams." },
];

export default function Shrine() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = (innerHeight - r.top) / (innerHeight + r.height); // 0 → 1 while visible
      el.style.setProperty("--s", Math.min(1, Math.max(0, p)).toFixed(4));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);

  const par = (k: number) => ({ transform: `translate3d(0, calc((var(--s,0) - .5) * ${k}px), 0)` });

  return (
    <section ref={ref} id="shrine" className="relative min-h-[118vh] md:min-h-[180vh] overflow-hidden" style={{ background: "linear-gradient(180deg, #07050a 0%, #1b0c18 35%, #3a0f16 70%, #12070b 100%)" }}>
      {/* Scene is a fixed-height block so the layout holds when lore cards stack on mobile */}
      <div className="absolute inset-x-0 top-0 h-[118vh] md:h-[180vh]">
      {/* Blood-red sun */}
      <div className="absolute left-1/2 top-[30%] md:top-[18%] h-[80vw] max-h-[620px] w-[80vw] max-w-[620px] md:h-[46vw] md:w-[46vw] -translate-x-1/2 rounded-full" style={{ background: "radial-gradient(circle, #e0283a 0%, #a3101f 55%, transparent 72%)", ...par(-260) }} />

      {/* Mountains */}
      <svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="absolute inset-x-0 top-[38%] h-[40vh] w-full" style={par(-120)}>
        <path d="M0 400 L0 250 L180 140 L320 230 L520 60 L700 220 L860 120 L1040 240 L1220 110 L1440 220 L1440 400Z" fill="#240a14" />
      </svg>
      <svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="absolute inset-x-0 top-[48%] h-[40vh] w-full" style={par(-40)}>
        <path d="M0 400 L0 280 L240 200 L420 270 L640 170 L820 260 L1020 190 L1240 270 L1440 210 L1440 400Z" fill="#160710" />
      </svg>

      {/* Shrine: 3D torii rendered in Blender, orbiting as you scroll */}
      <div className="absolute inset-x-0 top-[39%] md:top-[30%] flex justify-center" style={par(80)}>
        <ToriiSequence className="w-[104vw] max-w-[900px] md:w-[min(92vw,900px)]" />
      </div>

      {/* Mist */}
      <div className="absolute inset-x-0 top-[70%] h-[40vh] bg-gradient-to-b from-transparent via-[#12070b]/90 to-[#12070b]" />
      </div>

      {/* Sakura petals */}
      <div className="pointer-events-none absolute inset-0 z-20">
        {PETALS.map((p, i) => (
          <span
            key={i}
            className="petal absolute top-[-5%] rounded-[60%_0_60%_0] bg-[#f6b9c9]"
            style={{ left: `${p.left}%`, width: p.size, height: p.size * 0.8, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`, ["--drift" as string]: `${p.drift}px`, opacity: 0.8 }}
          />
        ))}
      </div>

      {/* Title */}
      <div className="relative z-30 px-6 pt-[15vh] text-center md:pt-[14vh]">
        <Reveal>
          <p className="text-[11px] uppercase tracking-[0.5em] text-gold">神社 · The Shrine</p>
          <h2 className="mx-auto mt-4 max-w-4xl font-display text-[10vw] font-black leading-[0.95] text-bone md:text-8xl">
            BORN WHERE<br />SPIRITS GATHER
          </h2>
        </Reveal>
      </div>

      {/* Lore cards */}
      <div className="relative z-30 mx-auto mt-[58vh] md:mt-[90vh] grid max-w-6xl gap-5 px-6 pb-28 sm:grid-cols-2 lg:grid-cols-4">
        {LORE.map((l, i) => (
          <Reveal key={l.t} delay={i * 0.12}>
            <div className="group h-full rounded-xl border border-gold/20 bg-black/40 p-6 backdrop-blur-md transition-colors hover:border-gold/60">
              <p className="font-kanji text-5xl text-[#e0283a] transition-transform duration-500 group-hover:-translate-y-1">{l.k}</p>
              <h3 className="mt-4 font-display text-lg font-extrabold uppercase tracking-wide text-bone">{l.t}</h3>
              <p className="mt-2 text-sm font-light leading-relaxed text-bone/70">{l.d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

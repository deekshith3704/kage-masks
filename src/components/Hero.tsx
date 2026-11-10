"use client";

import Image from "next/image";
import Link from "next/link";
import { MASKS } from "./masks-data";
import { useEffect, useRef } from "react";

const RING = "KAGE · 影 · PREMIUM ONI MASKS · 鬼 · HAND LACQUERED · ";

export default function Hero() {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  // Scroll progress (0 → 1 across the pinned section) + mouse, written to CSS vars.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const w = wrap.current, s = stage.current;
      if (!w || !s) return;
      const r = w.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      s.style.setProperty("--p", p.toFixed(4));
      // Full turn that never goes edge-on: width bottoms out at 45%, a small tilt keeps the depth.
      const a = p * Math.PI * 2;
      const c = Math.cos(a);
      s.style.setProperty("--sx", ((c < 0 ? -1 : 1) * Math.max(Math.abs(c), 0.45)).toFixed(3));
      s.style.setProperty("--ry", (Math.sin(a) * 28).toFixed(2) + "deg");
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    const onMouse = (e: MouseEvent) => {
      stage.current?.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
      stage.current?.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    addEventListener("mousemove", onMouse);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      removeEventListener("mousemove", onMouse);
      cancelAnimationFrame(raf);
    };
  }, []);

  const letters = ["K", "A", "G", "E"];

  return (
    <div ref={wrap} className="relative h-[220vh]">
      <section
        ref={stage}
        className="sticky top-0 h-svh min-h-[640px] w-full overflow-hidden"
        style={{
          background:
            "radial-gradient(55% 55% at 50% 45%, #44197a 0%, #1c0b2c 45%, #08050c 85%)",
          perspective: "1400px",
        }}
      >
        {/* grain */}
        <div
          className="pointer-events-none absolute inset-0 z-40 opacity-[0.08] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />

        {/* vertical gold lines */}
        <div className="pointer-events-none absolute inset-y-0 left-[22%] w-px bg-gradient-to-b from-transparent via-gold/25 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-[22%] w-px bg-gradient-to-b from-transparent via-gold/25 to-transparent" />

        {/* Nav */}
        <nav className="anim-rise absolute inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-6 md:px-14">
          <a href="#" aria-label="KAGE, back to top" className="flex h-11 w-11 items-center justify-center rounded-full border border-bone/70 font-kanji text-xl transition-colors hover:border-gold hover:text-gold">影</a>
          <div className="flex items-center gap-8 text-sm font-medium tracking-wide md:gap-12">
            <a href="#masks" className="hidden md:block hover:text-gold transition-colors">Collection</a>
            <Link href="/masks" className="hidden md:block hover:text-gold transition-colors">All masks</Link>
            <Link href="/try-on" className="hidden md:block hover:text-gold transition-colors">Try on</Link>
            <button aria-label="Open menu" onClick={() => dispatchEvent(new Event("kage:menu"))} className="group flex h-11 w-11 flex-col items-end justify-center gap-[5px]">
              <span className="h-[2px] w-6 bg-bone" /><span className="h-[2px] w-4 bg-bone transition-all group-hover:w-6 group-hover:bg-gold" /><span className="h-[2px] w-6 bg-bone" />
            </button>
          </div>
        </nav>

        {/* Big kanji — scales and turns as you scroll */}
        <div
          className="absolute inset-0 flex items-start justify-center"
          style={{
            transform:
              "translate3d(calc(var(--mx,0)*-20px), calc(var(--my,0)*-20px + var(--p,0)*-8vh), 0) scale(calc(1 + var(--p,0)*0.6)) rotate(calc(var(--p,0)*-12deg))",
            opacity: "calc(1 - var(--p,0)*0.6)",
          }}
        >
          <span
            className="font-kanji mt-[16vh] md:mt-[4vh] select-none leading-none text-transparent"
            style={{
              fontSize: "clamp(200px, 36vw, 560px)",
              WebkitTextStroke: "2px rgba(212,175,106,.55)",
              textShadow: "0 0 80px rgba(139,61,255,.6)",
            }}
          >
            鬼
          </span>
        </div>

        {/* Spinning text ring */}
        <div className="pointer-events-none absolute left-1/2 top-[48%] z-0 h-[min(78vh,720px,112vw)] w-[min(78vh,720px,112vw)] -translate-x-1/2 -translate-y-1/2">
          <svg viewBox="0 0 200 200" className="h-full w-full" style={{ transform: "rotate(calc(var(--p,0)*360deg))" }}>
            <defs><path id="ring" d="M100,100 m-90,0 a90,90 0 1,1 180,0 a90,90 0 1,1 -180,0" /></defs>
            <circle cx="100" cy="100" r="96" fill="none" stroke="rgba(212,175,106,.18)" strokeWidth=".3" />
            <text fill="rgba(239,233,245,.45)" fontSize="6.2" letterSpacing="2.2" fontFamily="var(--nf-display)" fontWeight="700">
              <textPath href="#ring">{RING + RING}</textPath>
            </text>
          </svg>
        </div>

        {/* Floor glow + light beam */}
        <div className="absolute bottom-[-25%] left-1/2 h-[55%] w-[75%] -translate-x-1/2 rounded-full bg-violet/30 blur-[120px]" />
        <div
          className="absolute left-1/2 top-0 h-full w-[90vw] md:w-[40vw] -translate-x-1/2 opacity-60"
          style={{ background: "linear-gradient(180deg, rgba(190,140,255,.25), transparent 70%)", clipPath: "polygon(40% 0, 60% 0, 100% 100%, 0 100%)" }}
        />

        {/* Character — rotates in 3D on scroll */}
        <div
          className="absolute inset-x-0 bottom-0 top-[24%] md:top-[9%] z-20 flex justify-center"
          style={{
            transformStyle: "preserve-3d",
            transform:
              "translate3d(calc(var(--mx,0)*24px), calc(var(--p,0)*4vh), 0) rotateY(calc(var(--ry,0deg) + var(--mx,0)*14deg)) rotateX(calc(var(--my,0)*-6deg)) scaleX(var(--sx,1)) scale(calc(1 + var(--p,0)*0.12))",
            willChange: "transform",
          }}
        >
          <div className="relative h-full w-[min(96vw,600px)] md:w-[min(72vw,600px)]">
            <Image
              src="/oni.webp"
              alt="Oni-masked samurai in violet and gold robes"
              fill
              priority
              unoptimized
              className="object-contain object-bottom"
              style={{ filter: "drop-shadow(0 0 22px rgba(139,61,255,.55)) drop-shadow(0 40px 50px rgba(0,0,0,.75)) contrast(1.06) saturate(1.1)" }}
            />
          </div>
        </div>

        {/* KAGE — letters split apart on scroll */}
        <h1
          aria-label="KAGE"
          className="pointer-events-none absolute inset-x-0 bottom-[5vh] z-30 flex justify-center font-display font-black leading-none text-bone"
          style={{ fontSize: "clamp(84px, 24vw, 360px)" }}
        >
          {letters.map((l, i) => {
            const dir = i - 1.5; // -1.5, -0.5, 0.5, 1.5
            return (
              <span
                key={l}
                aria-hidden
                className="inline-block"
                style={{
                  transform: `translate3d(calc(var(--p,0) * ${dir * 22}vw), calc(var(--p,0) * ${Math.abs(dir) * -10}vh), 0) rotate(calc(var(--p,0) * ${dir * 8}deg))`,
                  textShadow: "0 20px 60px rgba(0,0,0,.65)",
                  color: i === 2 ? "transparent" : undefined,
                  WebkitTextStroke: i === 2 ? "3px var(--bone)" : undefined,
                }}
              >
                <span className="anim-rise inline-block" style={{ animationDelay: `${0.15 + i * 0.08}s` }}>{l}</span>
              </span>
            );
          })}
        </h1>

        {/* Left copy */}
        <div
          className="absolute left-6 top-[12%] z-30 max-w-[230px] md:left-14 md:top-[32%]"
          style={{ transform: "translateX(calc(var(--p,0)*-40vw))", opacity: "calc(1 - var(--p,0)*2)" }}
        >
          <div className="anim-rise" style={{ animationDelay: ".4s" }}>
            <p className="text-[11px] uppercase tracking-[0.3em] text-gold">影 · Shadow Atelier</p>
            <p className="mt-3 text-sm font-light leading-relaxed text-bone/85">
              KAGE ONI — a hand-lacquered mask for those who walk between light and shadow.
            </p>
            <a href="#masks" className="pointer-events-auto mt-6 inline-block rounded-full border border-bone/80 px-7 py-2 text-sm transition-colors hover:border-gold hover:bg-gold hover:text-ink">
              Explore Masks
            </a>
          </div>
        </div>

        {/* Right copy */}
        <div
          className="absolute right-6 top-[32%] z-30 hidden max-w-[250px] md:right-14 md:block"
          style={{ transform: "translateX(calc(var(--p,0)*40vw))", opacity: "calc(1 - var(--p,0)*2)" }}
        >
          <div className="anim-rise" style={{ animationDelay: ".55s" }}>
            <p className="font-display text-5xl font-extrabold text-gold/90">01</p>
            <p className="mt-2 text-sm font-light leading-relaxed text-bone/85">
              Carved from hinoki, finished in urushi and gold leaf. Each mask carries the spirit of the oni — fierce protector, keeper of secrets.
            </p>
          </div>
        </div>

        {/* Vertical Japanese tagline */}
        <p
          className="font-kanji absolute left-6 top-1/2 z-30 hidden -translate-y-1/2 text-sm tracking-[0.6em] text-gold/70 lg:block md:left-14"
          style={{ writingMode: "vertical-rl", marginTop: "18vh", opacity: "calc(1 - var(--p,0)*2)" }}
        >
          影に生きる
        </p>

        {/* Gallery cards */}
        <div
          className="absolute bottom-10 right-6 z-30 hidden md:right-14 xl:block"
          style={{ transform: "translateY(calc(var(--p,0)*30vh))", opacity: "calc(1 - var(--p,0)*2.5)" }}
        >
          <div className="anim-rise relative h-36 w-44" style={{ animationDelay: ".7s" }}>
            {[
              { cls: "left-4 top-0 rotate-[-6deg]", mask: MASKS[4] },
              { cls: "right-0 top-4 rotate-[4deg]", mask: MASKS[8] },
              { cls: "left-0 bottom-0 rotate-[-2deg] w-32", mask: MASKS[2] },
            ].map((c) => (
              <Link key={c.mask.slug} href={`/masks/${c.mask.slug}`} aria-label={c.mask.name} className={`pointer-events-auto absolute h-20 w-24 overflow-hidden rounded-md border border-gold/50 bg-[#120a18] shadow-xl shadow-black/60 transition-transform hover:-translate-y-1 hover:border-gold ${c.cls}`}>
                <Image src={c.mask.img} alt="" fill unoptimized className="object-contain p-1" />
              </Link>
            ))}
            <span className="absolute -bottom-4 left-2 font-display text-[11px] font-extrabold tracking-[0.25em] text-gold">NEW FACES</span>
          </div>
        </div>

        {/* Socials + scroll cue */}
        <div className="absolute inset-x-0 bottom-5 z-40 flex flex-col items-center gap-3" style={{ opacity: "calc(1 - var(--p,0)*3)" }}>
          <div className="flex gap-6 text-bone">
            <a href="#" aria-label="Instagram" className="hover:text-gold transition-colors">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>
            </a>
            <a href="#" aria-label="X" className="hover:text-gold transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.9 2H22l-7.6 8.7L23 22h-6.8l-5.3-6.9L4.8 22H1.7l8.1-9.3L1 2h7l4.8 6.3L18.9 2Zm-1.2 18h1.7L7.4 3.9H5.6L17.7 20Z"/></svg>
            </a>
          </div>
          <span className="text-[10px] uppercase tracking-[0.4em] text-bone/60">Scroll</span>
        </div>

        {/* End-of-scroll reveal line */}
        <p
          className="absolute inset-x-0 top-[16%] z-30 text-center font-display text-xs font-bold uppercase tracking-[0.6em] text-gold"
          style={{ opacity: "calc((var(--p,0) - 0.6) * 3)" }}
        >
          The Collection Awaits
        </p>
      </section>
    </div>
  );
}

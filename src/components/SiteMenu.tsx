"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MASKS } from "./masks-data";

type LenisLike = { stop: () => void; start: () => void } | null | undefined;
const lenis = () => (window as Window & { lenis?: LenisLike }).lenis;

// page: a page of its own; id: a section of the home page
const SECTIONS = [
  { k: "面", label: "All masks", page: "/masks" },
  { k: "試", label: "Fitting room", page: "/try-on" },
  { k: "仮面", label: "The Collection", id: "masks" },
  { k: "匠", label: "The Atelier", id: "atelier" },
  { k: "問", label: "Ordering", id: "faq" },
];

/** Full-screen menu. Anything can open it with `dispatchEvent(new Event("kage:menu"))`. */
export default function SiteMenu({ home = false }: { home?: boolean }) {
  const [open, setOpen] = useState(false);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const toggle = () => setOpen((o) => !o);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("kage:menu", toggle);
    addEventListener("keydown", onKey);
    return () => { removeEventListener("kage:menu", toggle); removeEventListener("keydown", onKey); };
  }, []);

  // Freeze the page behind the menu; always release it when the menu unmounts (navigation)
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    lenis()?.stop(); html.style.overflow = "hidden";
    const t = setTimeout(() => closeBtn.current?.focus(), 60); // after it becomes visible
    return () => { clearTimeout(t); lenis()?.start(); html.style.overflow = ""; };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      aria-hidden={!open}
      inert={!open}
      className={`fixed inset-0 z-[150] overflow-y-auto bg-[#07050a]/97 backdrop-blur-xl transition-[opacity,visibility] duration-500 ${open ? "visible opacity-100" : "invisible opacity-0"}`}
    >
      <div className="pointer-events-none absolute -left-[10vw] top-1/3 h-[60vh] w-[60vh] rounded-full bg-violet/20 blur-[140px]" />

      <div className="relative flex items-center justify-between px-6 py-6 md:px-14">
        <Link href="/" onClick={close} aria-label="KAGE home" className="flex h-11 w-11 items-center justify-center rounded-full border border-bone/70 font-kanji text-xl transition-colors hover:border-gold hover:text-gold">影</Link>
        <button ref={closeBtn} onClick={close} aria-label="Close menu" className="group flex h-11 items-center gap-3 text-xs uppercase tracking-[0.35em] text-bone/70 transition-colors hover:text-gold">
          Close
          <span className="relative block h-5 w-5">
            <span className="absolute left-0 top-1/2 h-[2px] w-5 rotate-45 bg-current" />
            <span className="absolute left-0 top-1/2 h-[2px] w-5 -rotate-45 bg-current" />
          </span>
        </button>
      </div>

      <div className="relative mx-auto grid max-w-7xl gap-14 px-6 pb-16 pt-4 md:px-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20 lg:pt-10">
        <nav aria-label="Sections">
          <ul>
            {SECTIONS.map((s, i) => (
              <li
                key={s.label}
                className={`border-b border-bone/10 transition-all duration-700 ${open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
                style={{ transitionDelay: open ? `${0.08 + i * 0.07}s` : "0s" }}
              >
                <a
                  href={"page" in s ? s.page : home ? `#${s.id}` : `/#${s.id}`}
                  onClick={close}
                  className="group flex items-baseline gap-5 py-4 md:py-5"
                >
                  <span className="font-display text-xs font-bold tabular-nums text-gold/70">0{i + 1}</span>
                  <span className="font-display text-3xl font-black uppercase leading-none text-bone transition-colors group-hover:text-gold sm:text-4xl">{s.label}</span>
                  <span className="font-kanji ml-auto text-2xl text-bone/25 transition-colors group-hover:text-[#e0283a]">{s.k}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-10 max-w-sm text-sm font-light leading-relaxed text-bone/50">
            Twelve hand-lacquered masks, made one at a time in the KAGE atelier. Each takes forty days.
          </p>
        </nav>

        <div>
          <div className="flex items-center justify-between gap-4">
            <p className="text-[11px] uppercase tracking-[0.4em] text-gold">The twelve faces</p>
            <Link href="/masks" onClick={close} className="flex h-11 items-center text-[11px] uppercase tracking-[0.3em] text-bone/70 transition-colors hover:text-gold">The hall of faces →</Link>
          </div>
          <ul className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {MASKS.map((m, i) => (
              <li
                key={m.slug}
                className={`transition-all duration-700 ${open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
                style={{ transitionDelay: open ? `${0.15 + i * 0.03}s` : "0s" }}
              >
                <Link
                  href={`/masks/${m.slug}`}
                  onClick={close}
                  className="group block rounded-lg border border-bone/10 bg-white/[0.02] p-2 transition-[border-color,background,translate] hover:-translate-y-0.5 hover:border-gold/60 hover:bg-white/[0.05]"
                >
                  <span className="relative block aspect-square">
                    <Image src={m.img} alt="" fill unoptimized sizes="120px" className="object-contain transition-[scale] duration-500 group-hover:scale-[1.06]" />
                  </span>
                  <span className="mt-2 block truncate text-center text-[10px] uppercase tracking-[0.2em] text-bone/60 transition-colors group-hover:text-bone">{m.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

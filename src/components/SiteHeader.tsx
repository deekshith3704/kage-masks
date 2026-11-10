"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Slim header that slides in once the hero has been scrolled past. */
export default function SiteHeader() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => { raf = 0; setShown(scrollY > innerHeight * 1.6); };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[80] transition-[translate,opacity] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] ${shown ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-full opacity-0"}`}
      inert={!shown}
    >
      <div className="flex items-center justify-between border-b border-bone/10 bg-[#07050a]/70 px-6 py-3 backdrop-blur-md md:px-14">
        <a href="#" aria-label="KAGE, back to top" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-bone/60 font-kanji text-base transition-colors hover:border-gold hover:text-gold">影</span>
          <span className="font-display text-sm font-black tracking-[0.35em] text-bone">KAGE</span>
        </a>
        <nav aria-label="Main" className="hidden items-center gap-10 text-xs uppercase tracking-[0.3em] text-bone/70 md:flex">
          <a href="#masks" className="transition-colors hover:text-gold">Collection</a>
          <a href="#atelier" className="transition-colors hover:text-gold">Atelier</a>
          <a href="#faq" className="transition-colors hover:text-gold">Ordering</a>
          <Link href="/masks" className="text-gold transition-colors hover:text-bone">All masks</Link>
          <Link href="/try-on" className="text-gold transition-colors hover:text-bone">Try on</Link>
        </nav>
        <button
          onClick={() => dispatchEvent(new Event("kage:menu"))}
          aria-label="Open menu"
          className="group flex h-11 items-center gap-3 text-xs uppercase tracking-[0.35em] text-bone/80 transition-colors hover:text-gold"
        >
          Menu
          <span className="flex flex-col items-end gap-[4px]">
            <span className="h-[2px] w-5 bg-current" /><span className="h-[2px] w-3 bg-current transition-all group-hover:w-5" />
          </span>
        </button>
      </div>
    </header>
  );
}

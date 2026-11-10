"use client";

import { useEffect, useRef, type RefObject } from "react";

// The samurai putting on the Murasaki Oni mask: 47 frames cut from the hero video
// (public/hero-seq, background removed), scrubbed by scroll.
const FRAMES = 47;
const W = 1142, H = 680;
const FOCAL_X = 0.56;     // the character's centre, used when the frame has to be cropped (phones)
const END_AT = 0.72;      // the mask is fully on by 72% of the hero's scroll
const src = (i: number) => `/hero-seq/h_${String(i + 1).padStart(3, "0")}.webp`;

export default function HeroSequence({ track, className = "" }: { track: RefObject<HTMLDivElement | null>; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const imgs: HTMLImageElement[] = [];
    let current = -1, raf = 0;

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
      current = -1;
    };

    const draw = (i: number) => {
      const img = imgs[i];
      if (!img?.complete || !img.naturalWidth || i === current) return;
      current = i;
      const cw = c.width, ch = c.height;
      // Fit by height, bottom-aligned; on narrow screens crop the sides around the character
      const s = Math.max(ch / H, Math.min(cw / W, ch / H));
      const dw = W * s, dh = H * s;
      const dx = dw <= cw ? (cw - dw) / 2 : Math.min(0, Math.max(cw - dw, cw / 2 - FOCAL_X * dw));
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, dx, ch - dh, dw, dh);
    };

    const target = () => {
      if (reduce) return FRAMES - 1;
      const t = track.current;
      if (!t) return 0;
      const r = t.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      return Math.round(Math.min(1, p / END_AT) * (FRAMES - 1));
    };

    const update = () => { raf = 0; draw(target()); };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    const onResize = () => { size(); on(); };

    size();
    // first the frame on screen, then the rest in order
    const first = target();
    const order = [first, ...Array.from({ length: FRAMES }, (_, i) => i).filter((i) => i !== first)];
    for (const i of order) {
      const img = new Image();
      img.decoding = "async";
      if (i === first) img.fetchPriority = "high";
      img.onload = () => { if (i === target()) { current = -1; draw(i); } };
      img.src = src(i);
      imgs[i] = img;
    }

    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", onResize);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", onResize); cancelAnimationFrame(raf); };
  }, [track]);

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label="A white-haired samurai in violet and gold robes slowly puts on the Murasaki Oni mask"
      className={`h-full w-full ${className}`}
      // the video crops the top of his hair; fade that edge into the background
      style={{ maskImage: "linear-gradient(to bottom, transparent 0, #000 12%)", WebkitMaskImage: "linear-gradient(to bottom, transparent 0, #000 12%)" }}
    />
  );
}

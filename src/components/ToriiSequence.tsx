"use client";

import { useEffect, useRef } from "react";

// 36-frame camera orbit around the 3D torii, rendered in Blender (blender/kage-torii.blend).
const FRAMES = 36;
const src = (i: number) => `/torii/t_${String(i + 1).padStart(2, "0")}.webp`;

export default function ToriiSequence({ className = "" }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const imgs: HTMLImageElement[] = [];
    let current = -1;
    let raf = 0;

    const draw = (i: number) => {
      const img = imgs[i];
      if (!img?.complete || !img.naturalWidth || i === current) return;
      current = i;
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
    };

    // Progress of the canvas travelling through the viewport → frame index
    const target = () => {
      if (reduce) return Math.floor(FRAMES / 2);
      const r = c.getBoundingClientRect();
      const p = (innerHeight - r.top) / (innerHeight + r.height);
      return Math.round(Math.min(1, Math.max(0, p)) * (FRAMES - 1));
    };

    const update = () => { raf = 0; draw(target()); };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };

    // Load the frame we need first, then the rest
    const first = target();
    const order = [first, ...Array.from({ length: FRAMES }, (_, i) => i).filter((i) => i !== first)];
    // Load the frames only when the section comes near the screen
    const load = () => {
      for (const i of order) {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => { if (i === target()) { current = -1; draw(i); } };
        img.src = src(i);
        imgs[i] = img;
        if (reduce) break;
      }
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: "600px" });
    io.observe(c);

    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      io.disconnect();
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      width={1600}
      height={1120}
      role="img"
      aria-label="Vermilion torii gate with a gold 影 plaque, flanked by glowing stone lanterns"
      className={className}
      style={{ aspectRatio: "1600 / 1120", filter: "drop-shadow(0 0 40px rgba(224,40,58,.25)) drop-shadow(0 30px 40px rgba(0,0,0,.6))" }}
    />
  );
}

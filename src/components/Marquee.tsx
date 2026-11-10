import Link from "next/link";
import { MASKS } from "./masks-data";

/** Endless band of mask names between sections; each name opens its page. Pauses on hover. */
export default function Marquee() {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {MASKS.map((m) => (
        <li key={m.slug} className="flex items-center">
          <Link
            href={`/masks/${m.slug}`}
            tabIndex={hidden ? -1 : undefined}
            className="group flex items-center gap-4 px-8 py-7 md:px-12"
          >
            <span className="font-kanji text-2xl md:text-3xl" style={{ color: m.accent }}>{m.kanji}</span>
            <span className="font-display text-3xl font-black uppercase text-transparent transition-colors duration-300 [-webkit-text-stroke:1px_rgba(239,233,245,.55)] group-hover:text-bone md:text-5xl">
              {m.name}
            </span>
          </Link>
          <span className="h-2 w-2 rotate-45 bg-gold/60" />
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="All masks" className="marquee relative overflow-hidden border-y border-bone/10 bg-[#0a070d]">
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}

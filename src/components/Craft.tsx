import Reveal from "./Reveal";
import OniMask from "./OniMask";

const STEPS = [
  { n: "一", t: "Carve", d: "Each face begins as a block of hinoki cypress, shaped by hand over twelve days." },
  { n: "二", t: "Lacquer", d: "Up to thirty coats of urushi, each cured slowly in a humid chamber." },
  { n: "三", t: "Gild", d: "Gold leaf and kintsugi seams are laid by brush, one line at a time." },
  { n: "四", t: "Bless", d: "Finished masks are presented at the shrine before they leave the atelier." },
];

export default function Craft() {
  return (
    <section id="atelier" className="relative overflow-hidden bg-[#0d080f] px-6 py-24 md:px-14 md:py-32">
      <p className="font-kanji pointer-events-none absolute -right-10 top-10 select-none text-[38vw] leading-none text-white/[0.025]">匠</p>
      <div className="relative mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-2">
        <Reveal>
          <div className="relative mx-auto aspect-[4/5] w-[80%] max-w-md lg:w-full">
            <div className="absolute inset-6 rounded-full bg-[#8b3dff]/30 blur-3xl" />
            <div className="absolute inset-x-[18%] bottom-[6%] h-[10%] rounded-[50%] bg-black/70 blur-2xl" />
            <OniMask className="relative h-full w-full" />
            <span className="absolute bottom-4 left-0 font-display text-xs font-bold uppercase tracking-[0.4em] text-gold">Murasaki Oni · 3D</span>
          </div>
        </Reveal>
        <div>
          <Reveal>
            <p className="text-[11px] uppercase tracking-[0.5em] text-gold">匠 · The Atelier</p>
            <h2 className="mt-4 font-display text-[10vw] font-black leading-[0.95] text-bone md:text-7xl">FORTY DAYS.<br />ONE FACE.</h2>
          </Reveal>
          <div className="mt-12 divide-y divide-bone/10 border-y border-bone/10">
            {STEPS.map((s, i) => (
              <Reveal key={s.t} delay={i * 0.1}>
                <div className="group flex gap-6 py-6">
                  <span className="font-kanji w-12 text-4xl text-gold transition-transform duration-500 group-hover:scale-125">{s.n}</span>
                  <div>
                    <h3 className="font-display text-xl font-extrabold uppercase tracking-wide text-bone">{s.t}</h3>
                    <p className="mt-1 text-sm font-light leading-relaxed text-bone/65">{s.d}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

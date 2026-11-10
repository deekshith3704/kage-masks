import Reveal from "./Reveal";

// Placeholder answers: confirm materials, sizes, lead times and shipping with the atelier before launch.
const QA = [
  { q: "What is each mask made of?", a: "A carved hinoki cypress face, finished in natural urushi lacquer and gold leaf. Cords are braided silk; bells, chains and fittings are brass." },
  { q: "Can a mask be worn, or is it for display?", a: "Every mask is wearable, with a padded inner face and silk ties, and ships with a black lacquered wall mount for display." },
  { q: "How long until my mask arrives?", a: "Masks in the current run ship within two weeks. A new run is made to order and takes about forty days, plus shipping." },
  { q: "Do you ship worldwide?", a: "Yes. Each mask travels in a paulownia wood box with a signed certificate, fully insured and tracked." },
  { q: "How do I care for lacquer?", a: "Keep it out of direct sun and dry heat, dust it with a soft cloth, and never use water or polish. Urushi deepens in colour with age." },
  { q: "Can I commission my own face?", a: "Yes. Tell us the spirit you want to carry and we design it with you; commissions open twice a year." },
];

export default function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="relative overflow-hidden bg-[#07050a] px-6 py-24 md:px-14 md:py-32">
      <div className="relative mx-auto grid max-w-6xl gap-14 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <p className="text-[11px] uppercase tracking-[0.5em] text-gold">問 · Before you order</p>
          <h2 id="faq-title" className="mt-4 font-display text-[11vw] font-black leading-[0.95] text-bone md:text-6xl">QUESTIONS,<br />ANSWERED.</h2>
          <p className="mt-6 max-w-sm text-sm font-light leading-relaxed text-bone/60">
            Materials, fit, shipping and care. Anything else, write to the atelier and a maker will answer.
          </p>
        </Reveal>
        <div className="border-t border-bone/10">
          {QA.map((item) => (
            <details key={item.q} className="faq group border-b border-bone/10">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-left">
                <span className="font-display text-lg font-bold text-bone transition-colors group-hover:text-gold md:text-xl">{item.q}</span>
                <span className="relative h-4 w-4 shrink-0 text-gold" aria-hidden>
                  <span className="absolute left-0 top-1/2 h-px w-4 bg-current" />
                  <span className="absolute left-0 top-1/2 h-px w-4 rotate-90 bg-current transition-transform duration-300 group-open:rotate-0" />
                </span>
              </summary>
              <p className="max-w-xl pb-6 text-sm font-light leading-relaxed text-bone/65">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

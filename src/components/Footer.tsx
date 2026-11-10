import Reveal from "./Reveal";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#07050a] px-6 pb-10 pt-32 md:px-14">
      <div className="absolute left-1/2 top-0 h-[60vh] w-[60vh] -translate-x-1/2 rounded-full bg-[#8b3dff]/20 blur-[140px]" />
      <Reveal className="relative text-center">
        <p className="text-[11px] uppercase tracking-[0.5em] text-gold">影に生きる · Live in the shadow</p>
        <h2 className="mt-6 font-display text-[11vw] font-black text-bone md:text-7xl">CLAIM YOUR FACE</h2>
        <form className="mx-auto mt-10 flex max-w-md overflow-hidden rounded-full border border-bone/30 focus-within:border-gold">
          <input type="email" placeholder="Your email for private releases" className="min-w-0 flex-1 bg-transparent px-5 py-3 text-sm text-bone outline-none placeholder:text-bone/40" />
          <button type="button" className="bg-gold px-6 text-xs font-bold uppercase tracking-widest text-ink transition-colors hover:bg-bone">Join</button>
        </form>
      </Reveal>
      <p className="relative mt-24 select-none text-center font-display font-black leading-[0.8] text-transparent" style={{ fontSize: "24vw", WebkitTextStroke: "1px rgba(239,233,245,.18)" }}>
        KAGE
      </p>
      <div className="relative mt-8 flex flex-col items-center justify-between gap-4 border-t border-bone/10 pt-6 text-xs text-bone/50 md:flex-row">
        <span>© 2026 KAGE Atelier · Kyoto</span>
        <div className="flex gap-6">
          <a href="#masks" className="hover:text-gold">Masks</a>
          <a href="#shrine" className="hover:text-gold">Shrine</a>
          <a href="#atelier" className="hover:text-gold">Atelier</a>
          <a href="#faq" className="hover:text-gold">Ordering</a>
        </div>
      </div>
    </footer>
  );
}

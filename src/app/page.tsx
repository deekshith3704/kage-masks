import Hero from "@/components/Hero";
import Manifesto from "@/components/Manifesto";
import MasksGallery from "@/components/MasksGallery";
import Marquee from "@/components/Marquee";
import Shrine from "@/components/Shrine";
import Craft from "@/components/Craft";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import Experience from "@/components/Experience";
import SiteHeader from "@/components/SiteHeader";
import SiteMenu from "@/components/SiteMenu";

export default function Home() {
  return (
    <main className="overflow-x-clip">
      <Experience />
      <SiteHeader />
      <Hero />
      <Manifesto />
      <MasksGallery />
      <Marquee />
      <Shrine />
      <Craft />
      <Faq />
      <Footer />
      <SiteMenu home />
    </main>
  );
}

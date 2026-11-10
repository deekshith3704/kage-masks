import Hero from "@/components/Hero";
import Manifesto from "@/components/Manifesto";
import MasksGallery from "@/components/MasksGallery";
import Marquee from "@/components/Marquee";
import Shrine from "@/components/Shrine";
import Craft from "@/components/Craft";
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
      <Footer />
      <SiteMenu home />
    </main>
  );
}

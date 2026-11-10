import type { Metadata } from "next";
import Experience from "@/components/Experience";
import FittingRoom from "@/components/FittingRoom";

export const metadata: Metadata = {
  title: "The Fitting Room · KAGE",
  description: "Try every KAGE mask on the samurai: scroll and each face settles onto him.",
};

export default function TryOnPage() {
  return (
    <>
      <Experience intro={false} />
      <FittingRoom />
    </>
  );
}

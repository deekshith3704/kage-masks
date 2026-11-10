import type { Metadata } from "next";
import HallOfFaces from "@/components/HallOfFaces";

export const metadata: Metadata = {
  title: "The Hall of Faces · KAGE",
  description: "All twelve KAGE masks: oni, kitsune, Noh and warrior faces, hand-carved and lacquered.",
};

export default function MasksPage() {
  return <HallOfFaces />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import MaskDetail from "@/components/MaskDetail";
import { MASKS, getMask } from "@/components/masks-data";

export function generateStaticParams() {
  return MASKS.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata(props: PageProps<"/masks/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const mask = getMask(slug);
  if (!mask) return {};
  return { title: `${mask.name} · KAGE`, description: mask.lore };
}

// Reads the URL, so it lives inside Suspense; the dark shell around it is shared by every mask.
async function MaskFromParams({ params }: Pick<PageProps<"/masks/[slug]">, "params">) {
  const { slug } = await params;
  const i = MASKS.findIndex((m) => m.slug === slug);
  if (i < 0) notFound();
  const prev = MASKS[(i - 1 + MASKS.length) % MASKS.length];
  const next = MASKS[(i + 1) % MASKS.length];
  return <MaskDetail mask={MASKS[i]} prev={prev} next={next} total={MASKS.length} />;
}

export default function MaskPage(props: PageProps<"/masks/[slug]">) {
  return (
    <Suspense fallback={<div className="h-svh min-h-[640px] w-full bg-[#07050a]" />}>
      <MaskFromParams params={props.params} />
    </Suspense>
  );
}

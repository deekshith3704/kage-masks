export type Mask = {
  id: string;
  slug: string;
  family: "oni" | "kitsune" | "noh" | "warrior";
  /** Where the face sits in the image, for the try-on figure: centre (fx, fy) and cheek width (fw) as fractions; ar = width / height. */
  fit: { fx: number; fy: number; fw: number; ar: number };
  kanji: string;
  name: string;
  type: string;
  price: string;
  accent: string;
  img: string;
  lore: string;
};

// Prices are placeholders until real pricing is supplied.
export const MASKS: Mask[] = [
  { id: "01", slug: "murasaki-oni", fit: { fx: 0.5, fy: 0.61, fw: 0.56, ar: 0.751 }, family: "oni", kanji: "紫鬼", name: "Murasaki Oni", type: "Oni · Demon", price: "¥ 148,000", accent: "#8b3dff", img: "/masks/m1.webp", lore: "Violet lacquer carved with gold scrollwork, hung with chains and silk tassels. Guardian of the KAGE line." },
  { id: "02", slug: "kitsune", fit: { fx: 0.51, fy: 0.6, fw: 0.62, ar: 0.811 }, family: "kitsune", kanji: "狐", name: "Kitsune", type: "Fox Spirit", price: "¥ 96,000", accent: "#e0413f", img: "/masks/m2.webp", lore: "Messenger of Inari. White glaze, crimson markings, sakura and twin brass bells." },
  { id: "03", slug: "aka-oni", fit: { fx: 0.5, fy: 0.62, fw: 0.56, ar: 0.840 }, family: "oni", kanji: "赤鬼", name: "Aka Oni", type: "Oni · Demon", price: "¥ 152,000", accent: "#c8102e", img: "/masks/m3.webp", lore: "Crimson rage, braided cord and gilded horns. Worn to drive misfortune from the house." },
  { id: "04", slug: "kagemusha", fit: { fx: 0.48, fy: 0.56, fw: 0.62, ar: 0.800 }, family: "warrior", kanji: "影武者", name: "Kagemusha", type: "Shinobi · Veiled", price: "¥ 210,000", accent: "#d4af6a", img: "/masks/m4.webp", lore: "The shadow warrior. A black silk veil bound in gilded armour plates." },
  { id: "05", slug: "hannya", fit: { fx: 0.5, fy: 0.62, fw: 0.52, ar: 0.791 }, family: "noh", kanji: "般若", name: "Hannya", type: "Noh Theatre", price: "¥ 168,000", accent: "#f2a7b8", img: "/masks/m5.webp", lore: "A woman consumed by jealousy. Kintsugi cracks mended in gold, crowned with sakura." },
  { id: "06", slug: "menpo", fit: { fx: 0.5, fy: 0.24, fw: 0.66, ar: 0.906 }, family: "warrior", kanji: "面頬", name: "Menpō", type: "Half Mask", price: "¥ 124,000", accent: "#b3202a", img: "/masks/m6.webp", lore: "Iron battle half-mask with bared golden fangs, built to unsettle the enemy across the field." },
  { id: "07", slug: "ao-oni", fit: { fx: 0.5, fy: 0.63, fw: 0.52, ar: 0.740 }, family: "oni", kanji: "青鬼", name: "Ao Oni", type: "Oni · Demon", price: "¥ 158,000", accent: "#3b5bdb", img: "/masks/m7.webp", lore: "Indigo demon of the sea, crested with Hokusai waves and horns of gold." },
  { id: "08", slug: "shura", fit: { fx: 0.5, fy: 0.66, fw: 0.52, ar: 0.730 }, family: "warrior", kanji: "修羅", name: "Shura", type: "Fallen Spirit", price: "¥ 188,000", accent: "#ff2a2a", img: "/masks/m8.webp", lore: "Cracked obsidian bleeding red light, bound in torn cloth. The last mask of the war." },
  { id: "09", slug: "shiro-oni", fit: { fx: 0.53, fy: 0.62, fw: 0.47, ar: 0.773 }, family: "oni", kanji: "白鬼", name: "Shiro Oni", type: "Oni · Elder", price: "¥ 176,000", accent: "#e0283a", img: "/masks/m9.webp", lore: "An elder demon with a silver mane, crimson horns and flame marks painted across the brow." },
  { id: "10", slug: "ko-omote", fit: { fx: 0.63, fy: 0.6, fw: 0.52, ar: 0.682 }, family: "noh", kanji: "小面", name: "Ko-omote", type: "Noh · Kintsugi", price: "¥ 164,000", accent: "#f08aa8", img: "/masks/m10.webp", lore: "The serene Noh maiden, half broken and remade in gold, with sakura growing from the seam." },
  { id: "11", slug: "shogun", fit: { fx: 0.5, fy: 0.58, fw: 0.42, ar: 0.892 }, family: "warrior", kanji: "将軍", name: "Shōgun", type: "Kabuto · Helmet", price: "¥ 260,000", accent: "#c9a23f", img: "/masks/m11.webp", lore: "A gilded war helmet with crescent horns and the face of an oni. Command made visible." },
  { id: "12", slug: "yami-kitsune", fit: { fx: 0.5, fy: 0.63, fw: 0.6, ar: 0.761 }, family: "kitsune", kanji: "闇狐", name: "Yami Kitsune", type: "Fox Spirit · Shadow", price: "¥ 132,000", accent: "#b44dff", img: "/masks/m12.webp", lore: "A night fox wreathed in violet foxfire, marked with a golden crescent moon." },
];

export const getMask = (slug: string) => MASKS.find((m) => m.slug === slug);

export const FAMILIES = [
  { id: "all", label: "All faces" },
  { id: "oni", label: "Oni" },
  { id: "kitsune", label: "Kitsune" },
  { id: "noh", label: "Noh" },
  { id: "warrior", label: "Warrior" },
] as const;

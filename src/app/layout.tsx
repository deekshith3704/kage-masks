import type { Metadata } from "next";
import { Bodoni_Moda, Jost, Shippori_Mincho_B1 } from "next/font/google";
import "./globals.css";

// Display: high-contrast Didone, the fashion-editorial voice of the brand
const display = Bodoni_Moda({
  variable: "--nf-display",
  subsets: ["latin"],
  style: ["normal", "italic"], // variable font: every weight 400-900
});

// Body and labels: clean geometric sans
const body = Jost({
  variable: "--nf-body",
  subsets: ["latin"],
});

const kanji = Shippori_Mincho_B1({
  variable: "--nf-kanji",
  subsets: ["latin"],
  weight: ["800"],
});

export const metadata: Metadata = {
  title: "KAGE — Premium Japanese Masks",
  description: "Hand-finished oni and hannya masks, forged in shadow.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${kanji.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

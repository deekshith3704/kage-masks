import type { Metadata } from "next";
import { Montserrat, Poppins, Shippori_Mincho_B1 } from "next/font/google";
import "./globals.css";

const display = Montserrat({
  variable: "--nf-display",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

const body = Poppins({
  variable: "--nf-body",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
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

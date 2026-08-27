import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const materialSymbols = localFont({
  src: "../public/fonts/material-symbols-outlined-subset.woff2",
  variable: "--font-material-symbols",
  display: "swap",
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://dgldev.com/faddalai/"),
  title: {
    default: "Faddal AI",
    template: "%s | Faddal AI",
  },
  description: "AI Solutions and AI Training",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className={`light ${inter.variable} ${spaceGrotesk.variable} ${materialSymbols.variable}`} lang="en">
      <body className="flex flex-col lg:flex-row">{children}</body>
    </html>
  );
}

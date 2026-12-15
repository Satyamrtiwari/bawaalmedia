import type { Metadata } from "next";
import { Anton, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SITE_CONFIG } from "@/data/site-content";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.tagline}`,
  description:
    "We turn wild ideas into powerful brands, scroll-stopping content and digital experiences people actually remember.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    title: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.tagline}`,
    description:
      "Strategy, creativity, technology and execution under one roof. You bring the ambition. We'll bring the Bawaal.",
    images: [
      {
        url: "/images/og-marigold.jpg",
        width: 1200,
        height: 675,
        alt: "Bawaal Media — We Don't Do Ordinary. We Do Bawaal.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.tagline}`,
    description:
      "Strategy, creativity, technology and execution under one roof.",
    images: ["/images/og-marigold.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-mode="marigold"
      className={`${anton.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased selection:bg-[#FF3B1D] selection:text-[#0B0B0D]">
        {children}
      </body>
    </html>
  );
}

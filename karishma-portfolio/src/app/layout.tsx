import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { profile, siteUrl } from "@/lib/data";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Cursor from "@/components/ui/Cursor";

// Self-hosted (OFL-licensed) fonts: no runtime dependency on Google Fonts.
const serif = localFont({
  src: [
    { path: "./fonts/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
});
const body = localFont({ src: "./fonts/geist-latin-wght-normal.woff2", weight: "100 900", variable: "--font-body", display: "swap" });
const mono = localFont({ src: "./fonts/jetbrains-mono-latin-wght-normal.woff2", weight: "100 800", variable: "--font-code", display: "swap" });

const description =
  "Karishma Rathore — Computer Science graduate and Python developer working in computer vision and data analytics. Projects in ANPR, crime-data analytics and travel recommendation; published research on homography-based restricted zone detection.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Karishma Rathore — Python Developer · Computer Vision & Data Analytics",
    template: "%s — Karishma Rathore",
  },
  description,
  keywords: [
    "Karishma Rathore",
    "Python developer",
    "Computer vision",
    "OpenCV",
    "Data analytics",
    "ANPR",
    "Homography",
    "Portfolio",
  ],
  authors: [{ name: profile.name, url: profile.github }],
  creator: profile.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: "Karishma Rathore",
    title: "Karishma Rathore — Python Developer · Computer Vision & Data Analytics",
    description,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Karishma Rathore — Python Developer · Computer Vision & Data Analytics",
    description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#07080f",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "Python Developer",
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Bhilai", addressRegion: "Chhattisgarh", addressCountry: "IN" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Shri Shankaracharya Technical Campus, Bhilai" },
  sameAs: [profile.linkedin, profile.github],
  knowsAbout: ["Python", "Computer Vision", "OpenCV", "Tesseract OCR", "Data Analytics", "Pandas", "SQL"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${body.variable} ${mono.variable}`}>
      <body className="grain bg-ink text-ivory">
        <a
          href="#main"
          className="label fixed left-4 top-4 z-[100] -translate-y-24 bg-accent px-3 py-2 text-ink transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <SmoothScroll>{children}</SmoothScroll>
        <Cursor />
      </body>
    </html>
  );
}

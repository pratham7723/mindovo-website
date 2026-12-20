import type { Metadata } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { jsonLd, organizationJsonLd, websiteJsonLd, siteConfig } from "@/lib/seo";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "Mindovo | Premium Party Games & Jigsaw Puzzles India",
    template: "%s | Mindovo",
  },
  description:
    "Mindovo creates premium party games, card games, and jigsaw puzzles for memorable screen-free time with family and friends. Made in India. Shop direct at mindovo.in.",
  applicationName: "Mindovo",
  category: "Games & puzzles",
  keywords: [
    "Mindovo",
    "Mindovo India",
    "Mindovo games",
    "Mindovo puzzles",
    "Mindovo party games",
    "Bollywood Battle",
    "Bollywood battle card game",
    "Bollywood trivia card game",
    "Bollywood party game India",
    "party games India",
    "party card games India",
    "best party games India",
    "jigsaw puzzles India",
    "family games India",
    "card games India",
    "premium jigsaw puzzle",
    "tabletop games India",
    "board games India",
    "Indian party games",
    "screen-free games",
  ],
  authors: [{ name: "Mindovo", url: siteConfig.url }],
  creator: "Mindovo",
  publisher: "Mindovo",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  openGraph: {
    title: "Mindovo | Premium Party Games & Jigsaw Puzzles India",
    description:
      "Mindovo creates premium party games, card games, and jigsaw puzzles for memorable screen-free time with family and friends. Made in India.",
    url: "/",
    type: "website",
    locale: "en_IN",
    siteName: "Mindovo",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Mindovo — Premium Party Games and Jigsaw Puzzles from India" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mindovo | Premium Party Games & Jigsaw Puzzles India",
    description:
      "Mindovo creates premium party games, card games, and jigsaw puzzles for memorable screen-free time with family and friends.",
    images: ["/opengraph-image"],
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
      suppressHydrationWarning
      className={`${outfit.variable} ${plusJakartaSans.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(sessionStorage.getItem("mindovoIntroSeen"))document.documentElement.dataset.introSeen="1"}catch(e){}',
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@graph": [organizationJsonLd, websiteJsonLd],
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-brand-bg text-brand-text antialiased">
        {children}
      </body>
    </html>
  );
}

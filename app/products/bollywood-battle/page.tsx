import type { Metadata } from "next";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import SmoothScrollProvider from "@/components/ui/SmoothScrollProvider";
import BollywoodBattleSection from "@/components/bollywood-battle/BollywoodBattleSection";
import { ChevronLeft } from "lucide-react";
import { breadcrumbJsonLd, jsonLd, productJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Bollywood Battle | Mindovo Party Trivia Card Game",
  description: "Bollywood Battle by Mindovo — the premium party card game with 220+ dialogue, singing, and action trivia cards. For 3–12 players, ages 14+. Buy on Amazon India.",
  keywords: [
    "Bollywood Battle",
    "Bollywood battle card game",
    "Bollywood Battle game",
    "Bollywood trivia card game",
    "Bollywood party game India",
    "best party card game India",
    "party games India",
    "Indian party games",
    "Mindovo Bollywood Battle",
    "Mindovo party game",
    "buy Bollywood Battle India",
    "Bollywood Battle Amazon India",
    "party card games India",
    "card games for friends India",
  ],
  alternates: { canonical: "/products/bollywood-battle" },
  openGraph: {
    title: "Bollywood Battle | Mindovo Cinematic Party Trivia Card Game",
    description: "Bollywood Battle by Mindovo — premium party card game with 220+ trivia cards. For 3–12 players. Buy on Amazon India.",
    type: "website",
    locale: "en_IN",
    siteName: "Mindovo",
  }
};

export default function BollywoodBattlePage() {
  const product = productJsonLd("bollywood-battle");
  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Games & Puzzles", path: "/products" },
    { name: "Bollywood Battle", path: "/products/bollywood-battle" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@graph": [product, breadcrumbs],
          }),
        }}
      />
      <SmoothScrollProvider>
      <Navbar />
      <main className="flex-1 pt-24 bg-brand-bg">
        {/* Back Link Breadcrumb */}
        <div className="max-w-7xl mx-auto px-6 md:px-8 pt-8">
          <a
            href="/products"
            className="inline-flex items-center gap-1 text-xs font-display font-black tracking-widest uppercase text-brand-text/75 hover:text-brand-text transition-colors duration-200"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Games & Puzzles</span>
          </a>
        </div>

        <BollywoodBattleSection />
      </main>
      <Footer />
      </SmoothScrollProvider>
    </>
  );
}

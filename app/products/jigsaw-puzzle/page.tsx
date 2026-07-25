import type { Metadata } from "next";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import SmoothScrollProvider from "@/components/ui/SmoothScrollProvider";
import JigsawPuzzleSection from "@/components/jigsaw-puzzle/JigsawPuzzleSection";
import InteractiveGameZone from "@/components/home/InteractiveGameZone";
import { ChevronLeft } from "lucide-react";
import { breadcrumbJsonLd, jsonLd, productJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Mindovo 300-Piece Jigsaw Puzzle | Premium Anti-Glare Puzzle India",
  description: "The Mindovo 300-Piece Jigsaw Puzzle — velvet-matte anti-glare coating, eco-friendly recycled blueboard, zone-letter sorting, and a luxury gold-foil gift box. Buy on Amazon India.",
  keywords: [
    "Mindovo Jigsaw Puzzle",
    "Mindovo 300 piece puzzle",
    "300 Piece Puzzle India",
    "Eco Friendly Jigsaw Puzzle",
    "Anti Glare Puzzle India",
    "premium jigsaw puzzle India",
    "gift jigsaw puzzle India",
    "buy jigsaw puzzle India",
  ],
  alternates: { canonical: "/products/jigsaw-puzzle" },
  openGraph: {
    title: "Mindovo 300-Piece Jigsaw Puzzle | Premium Tabletop Puzzle India",
    description: "The Mindovo 300-Piece Jigsaw Puzzle — velvet-matte anti-glare, eco-friendly blueboard, luxury gift box. Buy on Amazon India.",
    type: "website",
    locale: "en_IN",
    siteName: "Mindovo",
  }
};

export default function JigsawPuzzlePage() {
  const product = productJsonLd("jigsaw-puzzle");
  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Games & Puzzles", path: "/products" },
    { name: "Mindovo Jigsaw Puzzle", path: "/products/jigsaw-puzzle" },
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

        <JigsawPuzzleSection />
        <InteractiveGameZone hideTabs defaultTab="jigsaw" />
      </main>
      <Footer />
      </SmoothScrollProvider>
    </>
  );
}

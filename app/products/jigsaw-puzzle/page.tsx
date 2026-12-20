import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import SmoothScrollProvider from "@/components/ui/SmoothScrollProvider";
import JigsawPuzzleSection from "@/components/jigsaw-puzzle/JigsawPuzzleSection";
import InteractiveGameZone from "@/components/home/InteractiveGameZone";
import { ChevronLeft } from "lucide-react";
import { getLiveProductBySlug } from "@/lib/data/fetchProducts";
import { breadcrumbJsonLd, jsonLd, productJsonLd } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Mindovo 300-Piece Jigsaw Puzzle | Premium Anti-Glare Puzzle India",
  description:
    "The Mindovo 300-Piece Jigsaw Puzzle — velvet-matte anti-glare coating, eco-friendly recycled blueboard, zone-letter sorting, and a luxury gold-foil gift box. Shop direct on mindovo.in.",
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
    description:
      "The Mindovo 300-Piece Jigsaw Puzzle — velvet-matte anti-glare, eco-friendly blueboard, luxury gift box. Shop direct on mindovo.in.",
    type: "website",
    locale: "en_IN",
    siteName: "Mindovo",
  },
};

export default async function JigsawPuzzlePage() {
  const shopifyProduct = await getLiveProductBySlug(
    "jigsaw-puzzle-300-pieces-artwork-puzzle"
  );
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
            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-xs font-display font-black tracking-widest uppercase text-brand-text/75 hover:text-brand-text transition-colors duration-200"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Games & Puzzles</span>
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="max-w-7xl mx-auto px-6 md:px-8 py-16 text-sm text-brand-text/60">
                Loading puzzle options...
              </div>
            }
          >
            <JigsawPuzzleSection shopifyProduct={shopifyProduct} />
          </Suspense>
          <InteractiveGameZone hideTabs defaultTab="jigsaw" />
        </main>
        <Footer />
      </SmoothScrollProvider>
    </>
  );
}

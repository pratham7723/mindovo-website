import type { Metadata } from "next";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import SmoothScrollProvider from "@/components/ui/SmoothScrollProvider";
import SignatureScroll from "@/components/products/SignatureScroll";
import FeatureBentoGrid from "@/components/features/FeatureBentoGrid";
import GiftingSection from "@/components/features/GiftingSection";
import ProductGallery from "@/components/products/ProductGallery";
import FinalCTA from "@/components/ui/FinalCTA";
import { breadcrumbJsonLd, jsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "The Mindovo Experience | Premium Party Games & Gifting",
  description:
    "Discover how Mindovo creates premium party games and jigsaw puzzles. Velvet-matte finishes, rigid gift boxes, eco-friendly blueboard — crafted for unforgettable game nights and gifting.",
  keywords: [
    "Mindovo experience",
    "premium party games India",
    "Bollywood Battle packaging",
    "premium jigsaw puzzle materials",
    "gift-ready party games India",
    "velvet-touch puzzle finish",
    "premium card game India",
    "screen-free gifting India",
  ],
  alternates: { canonical: "/experience" },
  openGraph: {
    title: "The Mindovo Experience | Premium Party Games & Gifting",
    description:
      "Velvet-matte finishes, rigid gold-foil gift boxes, eco-friendly blueboard — how Mindovo crafts premium party games and jigsaw puzzles.",
    type: "website",
    locale: "en_IN",
    siteName: "Mindovo",
  },
};

export default function ExperiencePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@graph": [
              breadcrumbJsonLd([
                { name: "Home", path: "/" },
                { name: "Experience", path: "/experience" },
              ]),
            ],
          }),
        }}
      />
      <SmoothScrollProvider>
        <Navbar />
        <main className="flex-1 pt-16">
          <h1 className="sr-only">
            The Mindovo Experience: Premium Party Games, Card Games & Jigsaw Puzzles Made in India
          </h1>
          {/* Pinned Scroll Assembly experience */}
          <SignatureScroll />

          {/* Bento characteristics of material quality */}
          <FeatureBentoGrid />

          {/* Parallax horizontal photo showroom */}
          <ProductGallery />

          {/* Gifting promotion layout */}
          <GiftingSection />

          {/* Conversion Footer */}
          <FinalCTA />
        </main>
        <Footer />
      </SmoothScrollProvider>
    </>
  );
}


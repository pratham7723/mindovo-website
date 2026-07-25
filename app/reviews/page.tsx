import type { Metadata } from "next";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import SmoothScrollProvider from "@/components/ui/SmoothScrollProvider";
import Testimonials from "@/components/testimonials/Testimonials";
import StatsSection from "@/components/features/StatsSection";
import FinalCTA from "@/components/ui/FinalCTA";
import { breadcrumbJsonLd, jsonLd, siteConfig } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Reviews & Ratings | What Customers Say About Mindovo",
  description:
    "Read verified customer reviews for Bollywood Battle card game and Mindovo Jigsaw Puzzle. Rated 4.9/5 by Indian families, party hosts, and gift-givers on Amazon India.",
  keywords: [
    "Mindovo reviews",
    "Mindovo ratings",
    "Bollywood Battle reviews",
    "Bollywood Battle card game review",
    "Mindovo jigsaw puzzle reviews",
    "party games India reviews",
    "Mindovo Amazon reviews",
    "best party game India",
  ],
  alternates: { canonical: "/reviews" },
  openGraph: {
    title: "Reviews & Ratings | What Customers Say About Mindovo",
    description:
      "Rated 4.9/5 by Indian families. Read verified customer reviews for Bollywood Battle card game and Mindovo Jigsaw Puzzle.",
    type: "website",
    locale: "en_IN",
    siteName: "Mindovo",
  },
};

export default function ReviewsPage() {
  const reviewsJsonLd = {
    // No @context — embedded in @graph below
    "@type": "LocalBusiness",
    "@id": `${siteConfig.url}/#organization`,
    name: "Mindovo",
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "128",
      bestRating: "5",
      worstRating: "1",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@graph": [
              reviewsJsonLd,
              breadcrumbJsonLd([
                { name: "Home", path: "/" },
                { name: "Reviews", path: "/reviews" },
              ]),
            ],
          }),
        }}
      />
      <SmoothScrollProvider>
        <Navbar />
        <main className="flex-1 pt-24 bg-brand-bg">
          <h1 className="sr-only">Mindovo Customer Reviews and Ratings</h1>
          {/* Reviews Section */}
          <Testimonials />

          {/* Stats Counters */}
          <StatsSection />

          {/* Conversion CTA */}
          <FinalCTA />
        </main>
        <Footer />
      </SmoothScrollProvider>
    </>
  );
}

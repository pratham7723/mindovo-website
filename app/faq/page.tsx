import type { Metadata } from "next";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import SmoothScrollProvider from "@/components/ui/SmoothScrollProvider";
import FAQ from "@/components/faq/FAQ";
import FinalCTA from "@/components/ui/FinalCTA";
import { faqItems } from "@/data/faq";
import { breadcrumbJsonLd, jsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Help & FAQ | Mindovo Games & Puzzles Support",
  description:
    "Got questions about Bollywood Battle or Mindovo Jigsaw Puzzle? Find answers about gameplay rules, shipping times, returns, and gifting options — all in one place.",
  keywords: [
    "Mindovo FAQ",
    "Mindovo support",
    "Bollywood Battle rules",
    "Bollywood Battle card game help",
    "how to play Bollywood Battle",
    "Mindovo jigsaw puzzle help",
    "party games FAQ India",
    "Mindovo shipping India",
    "Mindovo gifting",
    "Mindovo returns",
  ],
  alternates: { canonical: "/faq" },
  openGraph: {
    title: "Help & FAQ | Mindovo Games & Puzzles Support",
    description:
      "Got questions about Bollywood Battle or Mindovo Jigsaw Puzzle? Find answers about gameplay, shipping, and gifting.",
    type: "website",
    locale: "en_IN",
    siteName: "Mindovo",
  },
};

export default function FAQPage() {
  const faqJsonLd = {
    // No @context — embedded in a @graph wrapper below
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@graph": [faqJsonLd, breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }])],
          }),
        }}
      />
      <SmoothScrollProvider>
      <Navbar />
      <main className="flex-1 pt-24 bg-brand-bg">
        <h1 className="sr-only">Mindovo Frequently Asked Questions</h1>
        {/* FAQ Accordion Section */}
        <FAQ />

        {/* Conversion CTA */}
        <FinalCTA />
      </main>
      <Footer />
      </SmoothScrollProvider>
    </>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import SmoothScrollProvider from "@/components/ui/SmoothScrollProvider";
import ProductShowcase from "@/components/products/ProductShowcase";
import FilteredProductGrid from "@/components/shop/FilteredProductGrid";
import FinalCTA from "@/components/ui/FinalCTA";
import { products } from "@/data/products";
import { getLiveCategories, getLiveProductCards } from "@/lib/data/fetchProducts";
import { absoluteUrl, jsonLd } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Mindovo Games & Puzzles | Party Games, Card Games & Jigsaw Puzzles",
  description: "Browse the official Mindovo catalog of tabletop games, family party games, and premium jigsaw puzzles. Made in India, crafted for offline bonding and screen-free fun.",
  keywords: [
    "Mindovo",
    "Mindovo Puzzles",
    "Mindovo Games",
    "Bollywood Battle Game",
    "Mindovo Board Games",
    "Family Game Night India",
    "Gifting Board Games India",
    "tabletop games India",
    "buy party games India",
  ],
  alternates: { canonical: "/products" },
  openGraph: {
    title: "Mindovo Games & Puzzles | Party Games, Card Games & Jigsaw Puzzles",
    description: "Browse the official Mindovo catalog of tabletop games, family party games, and premium jigsaw puzzles. Made in India.",
    type: "website",
    locale: "en_IN",
    siteName: "Mindovo",
  }
};

export default async function ProductsPage() {
  const publishedProducts = products.filter((product) => product.isPublished);
  const [liveProducts, liveCategories] = await Promise.all([
    getLiveProductCards(),
    getLiveCategories(),
  ]);

  const itemListEntries = [
    ...publishedProducts.map((product) => ({
      url: absoluteUrl(product.websiteUrl),
      name: product.name,
    })),
    ...liveProducts.map((product) => ({
      url: absoluteUrl(`/${product.category}/${product.slug}`),
      name: product.title,
    })),
  ];

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Mindovo Party Games, Card Games and Jigsaw Puzzles",
    url: absoluteUrl("/products"),
    mainEntity: {
      "@type": "ItemList",
      itemListElement: itemListEntries.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: item.url,
        name: item.name,
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(collectionJsonLd) }} />
      <SmoothScrollProvider>
      <Navbar />
      <main className="flex-1 pt-16 bg-brand-bg">
        <h1 className="sr-only">Mindovo Party Games, Card Games and Jigsaw Puzzles</h1>
        <ProductShowcase bgColor="bg-brand-bg" />
        {liveProducts.length > 0 && (
          <section className="py-16 bg-brand-bg border-t border-brand-text/10">
            <div className="max-w-7xl mx-auto px-6 md:px-8">
              <div className="mb-10">
                <span className="text-[10px] font-display font-black tracking-[0.4em] text-puzzle-blue uppercase">
                  Direct Store
                </span>
                <h2 className="text-3xl md:text-4xl font-display font-black text-brand-text mt-2 tracking-tight">
                  Shop All Releases
                </h2>
              </div>
              <Suspense
                fallback={
                  <div className="py-8 text-sm text-brand-text/60">
                    Loading catalog...
                  </div>
                }
              >
                <FilteredProductGrid
                  products={liveProducts}
                  categories={liveCategories}
                  activeCategory="all"
                />
              </Suspense>
            </div>
          </section>
        )}
        <FinalCTA />
      </main>
      <Footer />
      </SmoothScrollProvider>
    </>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import SmoothScrollProvider from "@/components/ui/SmoothScrollProvider";
import FilteredProductGrid from "@/components/shop/FilteredProductGrid";
import {
  formatCategoryTitle,
  getLiveCategories,
  getLiveProductCards,
} from "@/lib/data/fetchProducts";
import { absoluteUrl, breadcrumbJsonLd, jsonLd } from "@/lib/seo";

export const revalidate = 3600;

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const normalizedCategory = category.toLowerCase();
  const isAll = normalizedCategory === "all";

  const products = await getLiveProductCards(
    isAll ? undefined : [normalizedCategory]
  );

  if (!isAll && products.length === 0) {
    return {
      title: "Category Not Found",
      robots: { index: false, follow: false },
    };
  }

  const label = formatCategoryTitle(normalizedCategory);
  const title = isAll
    ? "Shop All Mindovo Games & Puzzles"
    : `${label} | Mindovo Shop`;
  const description = isAll
    ? "Browse all Mindovo party games, card games, board games, and jigsaw puzzles with direct Shopify checkout."
    : `Explore Mindovo ${label.toLowerCase()} crafted for memorable screen-free family and friend gatherings.`;

  return {
    title,
    description,
    alternates: { canonical: `/${normalizedCategory}` },
    openGraph: {
      title,
      description,
      url: `/${normalizedCategory}`,
      type: "website",
      locale: "en_IN",
      siteName: "Mindovo",
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const normalizedCategory = category.toLowerCase();
  const isAll = normalizedCategory === "all";

  const [products, allCategories] = await Promise.all([
    getLiveProductCards(isAll ? undefined : [normalizedCategory]),
    getLiveCategories(),
  ]);

  const categoryExists = allCategories.some(
    (c) => c.slug === normalizedCategory
  );

  if (!isAll && products.length === 0 && !categoryExists) {
    notFound();
  }

  const categoryTitle = formatCategoryTitle(normalizedCategory);

  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Games & Puzzles", path: "/products" },
    { name: categoryTitle, path: `/${normalizedCategory}` },
  ]);

  const collectionPageJsonLd = {
    "@type": "CollectionPage",
    "@id": absoluteUrl(`/${normalizedCategory}`),
    name: `${categoryTitle} — Mindovo`,
    url: absoluteUrl(`/${normalizedCategory}`),
    mainEntity: {
      "@type": "ItemList",
      itemListElement: products.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(`/${product.category}/${product.slug}`),
        name: product.title,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@graph": [breadcrumbs, collectionPageJsonLd],
          }),
        }}
      />
      <SmoothScrollProvider>
        <Navbar />
        <main className="flex-1 pt-28 pb-24 bg-brand-bg">
          <div className="max-w-7xl mx-auto px-6 md:px-8">
            <div className="mb-8">
              <Link
                href="/products"
                className="inline-flex items-center gap-1 text-xs font-display font-black tracking-widest uppercase text-brand-text/75 hover:text-brand-text transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back to Games & Puzzles</span>
              </Link>

              <h1 className="text-4xl md:text-5xl font-display font-black text-brand-text mt-4 tracking-tight">
                {categoryTitle}
              </h1>
              <p className="text-base text-brand-text/80 mt-2 max-w-2xl">
                Premium screen-free entertainment crafted in India, with instant
                direct checkout via Shopify.
              </p>
            </div>

            <Suspense
              fallback={
                <div className="py-12 text-sm text-brand-text/60">
                  Loading catalog...
                </div>
              }
            >
              <FilteredProductGrid
                products={products}
                categories={allCategories}
                activeCategory={normalizedCategory}
              />
            </Suspense>
          </div>
        </main>
        <Footer />
      </SmoothScrollProvider>
    </>
  );
}

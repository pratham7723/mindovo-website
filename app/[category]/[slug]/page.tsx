import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import SmoothScrollProvider from "@/components/ui/SmoothScrollProvider";
import ProductDetailClient from "@/components/shop/ProductDetailClient";
import {
  formatCategoryTitle,
  getLiveProductBySlug,
} from "@/lib/data/fetchProducts";
import { faqItems } from "@/data/faq";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  jsonLd,
  siteConfig,
} from "@/lib/seo";

export const revalidate = 3600;

interface ProductPageProps {
  params: Promise<{ category: string; slug: string }>;
}

function isProductInCategory(
  product: { category: string; categories: string[] },
  category: string
): boolean {
  const target = category.toLowerCase();
  if (target === "all") return true;
  if (product.category.toLowerCase() === target) return true;
  return product.categories.some((c) => c.toLowerCase() === target);
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { category, slug } = await params;
  const product = await getLiveProductBySlug(slug);

  if (!product || !isProductInCategory(product, category)) {
    return {
      title: "Product Not Found",
      robots: { index: false, follow: false },
    };
  }

  const canonicalPath = `/${category.toLowerCase()}/${product.slug}`;

  return {
    title: product.seoTitle || product.title,
    description: product.seoDescription || product.shortDescription,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title: product.seoTitle || product.title,
      description: product.seoDescription || product.shortDescription,
      url: canonicalPath,
      type: "website",
      locale: "en_IN",
      siteName: "Mindovo",
      ...(product.primaryImage
        ? { images: [{ url: product.primaryImage, alt: product.title }] }
        : {}),
    },
  };
}

export default async function DynamicProductPage({ params }: ProductPageProps) {
  const { category, slug } = await params;
  const normalizedCategory = category.toLowerCase();
  const product = await getLiveProductBySlug(slug);

  if (!product || !isProductInCategory(product, normalizedCategory)) {
    notFound();
  }

  const canonicalPath = `/${normalizedCategory}/${product.slug}`;
  const canonicalUrl = absoluteUrl(canonicalPath);
  const categoryTitle = formatCategoryTitle(normalizedCategory);

  const productJsonLd = {
    "@type": "Product",
    "@id": `${canonicalUrl}#product`,
    name: product.title,
    description: product.seoDescription || product.shortDescription,
    image: product.images.length > 0 ? product.images : undefined,
    url: canonicalUrl,
    sku: product.variants[0]?.sku || undefined,
    category: categoryTitle,
    brand: {
      "@type": "Brand",
      name: siteConfig.name,
    },
    manufacturer: {
      "@id": `${siteConfig.url}/#organization`,
    },
    ...(product.specs.length > 0
      ? {
          additionalProperty: product.specs.map((spec) => ({
            "@type": "PropertyValue",
            name: spec.label,
            value: spec.value,
          })),
        }
      : {}),
    offers: {
      "@type": "Offer",
      price: product.price.toFixed(2),
      priceCurrency: "INR",
      availability:
        product.stockStatus === "in_stock"
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      url: canonicalUrl,
      seller: {
        "@id": `${siteConfig.url}/#organization`,
      },
    },
  };

  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: categoryTitle, path: `/${normalizedCategory}` },
    { name: product.title, path: canonicalPath },
  ]);

  const faqPageJsonLd = {
    "@type": "FAQPage",
    "@id": `${canonicalUrl}#faq`,
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@graph": [productJsonLd, breadcrumbs, faqPageJsonLd],
          }),
        }}
      />
      <SmoothScrollProvider>
        <Navbar />
        <main className="flex-1 pt-24 pb-20 bg-brand-bg">
          <div className="max-w-7xl mx-auto px-6 md:px-8 pt-6">
            <Link
              href={`/${normalizedCategory}`}
              className="inline-flex items-center gap-1 text-xs font-display font-black tracking-widest uppercase text-brand-text/75 hover:text-brand-text transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to {categoryTitle}</span>
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="max-w-7xl mx-auto px-6 md:px-8 py-12 text-sm text-brand-text/60">
                Loading product...
              </div>
            }
          >
            <ProductDetailClient product={product} />
          </Suspense>
        </main>
        <Footer />
      </SmoothScrollProvider>
    </>
  );
}

import { NextResponse } from "next/server";
import { getLiveProductCards } from "@/lib/data/fetchProducts";
import { absoluteUrl } from "@/lib/seo";

export const revalidate = 3600;

export async function GET() {
  const products = await getLiveProductCards();

  return NextResponse.json({
    updatedAt: new Date().toISOString(),
    currency: "INR",
    count: products.length,
    products: products.map((p) => ({
      title: p.title,
      slug: p.slug,
      category: p.category,
      categories: p.categories,
      description: p.shortDescription,
      price: p.price,
      compareAtPrice: p.compareAtPrice,
      stockStatus: p.stockStatus,
      image: p.image ? absoluteUrl(p.image) : null,
      url: absoluteUrl(`/${p.category}/${p.slug}`),
      updatedAt: p.updatedAt,
    })),
  });
}

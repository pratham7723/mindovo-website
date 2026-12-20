import { MetadataRoute } from "next";
import { products } from "@/data/products";
import { blogs } from "@/data/blogs";
import { absoluteUrl } from "@/lib/seo";
import { getLiveCategories, getLiveProductCards } from "@/lib/data/fetchProducts";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = absoluteUrl().replace(/\/$/, "");

  const routes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
      images: [absoluteUrl("/lifestyle-assembling.png")],
    },
    {
      url: `${baseUrl}/products`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/experience`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/reviews`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
      images: [
        absoluteUrl("/fashion-dux-eyewear.png"),
        absoluteUrl("/lifestyle-assembling.png"),
      ],
    },
  ];

  // Existing static curated product pages
  const staticProductRoutes: MetadataRoute.Sitemap = products
    .filter((p) => p.isPublished)
    .map((p) => ({
      url: `${baseUrl}/products/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
      images: [absoluteUrl(p.image)],
    }));

  // Live Shopify-synced categories & product routes (using shopify_updated_at)
  const [liveProducts, liveCategories] = await Promise.all([
    getLiveProductCards(),
    getLiveCategories(),
  ]);

  const categoryRoutes: MetadataRoute.Sitemap = liveCategories.map((cat) => ({
    url: `${baseUrl}/${cat.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const liveProductRoutes: MetadataRoute.Sitemap = liveProducts.map((p) => ({
    url: `${baseUrl}/${p.category}/${p.slug}`,
    lastModified: new Date(p.updatedAt),
    changeFrequency: "weekly",
    priority: 0.9,
    ...(p.image ? { images: [absoluteUrl(p.image)] } : {}),
  }));

  // Blog post routes
  const blogRoutes: MetadataRoute.Sitemap = blogs.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt ?? post.publishedAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const seenUrls = new Set<string>();
  const combined: MetadataRoute.Sitemap = [];
  for (const entry of [
    ...routes,
    ...categoryRoutes,
    ...staticProductRoutes,
    ...liveProductRoutes,
    ...blogRoutes,
  ]) {
    if (!seenUrls.has(entry.url)) {
      seenUrls.add(entry.url);
      combined.push(entry);
    }
  }

  return combined;
}

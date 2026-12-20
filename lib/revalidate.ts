import { revalidatePath } from "next/cache";

export interface RevalidateCatalogOptions {
  categories?: string[];
  slugs?: Array<{ category: string; slug: string }>;
}

/**
 * Revalidates Next.js cached catalog routes, category pages, PDP routes,
 * sitemaps, and product feeds after a Shopify sync or webhook update.
 */
export function revalidateCatalog(options: RevalidateCatalogOptions = {}): void {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/sitemap.xml");
  revalidatePath("/api/products/feed");
  revalidatePath("/[category]", "page");
  revalidatePath("/[category]/[slug]", "page");

  if (options.categories) {
    for (const category of new Set(options.categories)) {
      if (category) {
        revalidatePath(`/${category}`);
      }
    }
  }

  if (options.slugs) {
    for (const item of options.slugs) {
      if (item.category && item.slug) {
        revalidatePath(`/${item.category}/${item.slug}`);
      }
    }
  }
}

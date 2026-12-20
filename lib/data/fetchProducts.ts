import { cache } from "react";
import connectToDatabase from "@/lib/mongodb";
import Product, {
  type ProductOption,
  type ProductSpec,
  type ProductStockStatus,
  type StockStatus,
} from "@/lib/models/Product";

export interface ProductCardDTO {
  title: string;
  slug: string;
  category: string;
  categories: string[];
  shortDescription: string;
  price: number;
  compareAtPrice: number | null;
  stockStatus: ProductStockStatus;
  image: string;
  updatedAt: string;
  priority: number;
}

export interface ProductVariantDTO {
  id: string;
  shopify_variant_id: string;
  title: string;
  price: number;
  compare_at_price: number | null;
  inventory_quantity: number;
  stock_status: StockStatus;
  sku: string;
  selectedOptions: Array<{ name: string; value: string }>;
  image: string;
}

export interface ProductDetailDTO {
  id: string;
  shopify_id: string;
  shopify_variant_id: string;
  title: string;
  slug: string;
  category: string;
  categories: string[];
  price: number;
  compareAtPrice: number | null;
  stockStatus: ProductStockStatus;
  inventoryQuantity: number;
  seoTitle: string;
  seoDescription: string;
  description: string;
  shortDescription: string;
  features: string[];
  specs: ProductSpec[];
  options: ProductOption[];
  variants: ProductVariantDTO[];
  primaryImage: string;
  images: string[];
  updatedAt: string;
  priority: number;
}

export interface CategorySummaryDTO {
  slug: string;
  label: string;
  count: number;
}

function toDisplayPrice(minorUnits: number | null | undefined): number {
  if (typeof minorUnits !== "number" || !Number.isFinite(minorUnits)) return 0;
  return minorUnits / 100;
}

export function stripHtml(html: string | null | undefined, maxLength = 160): string {
  if (!html) return "";
  const plain = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength - 1).trimEnd()}…`;
}

export function formatCategoryTitle(slug: string): string {
  if (!slug || slug === "all") return "All Products";
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function formatInr(amount: number): string {
  const hasDecimals = Math.round(amount * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(amount);
}

const ACTIVE_FILTER = {
  stock_status: { $ne: "deleted" as const },
  isHidden: { $ne: true },
};

/**
 * Lightweight card query returning only fields needed for category grids,
 * sitemaps, and feeds to keep RSC/HTML payloads small.
 */
export async function getLiveProductCards(
  categories?: string[]
): Promise<ProductCardDTO[]> {
  if (!process.env.MONGODB_URI) {
    return [];
  }

  try {
    await connectToDatabase();

    const normalizedCategories = (categories ?? [])
      .map((c) => c.trim().toLowerCase())
      .filter((c) => Boolean(c) && c !== "all");

    const filter: Record<string, unknown> = { ...ACTIVE_FILTER };
    if (normalizedCategories.length > 0) {
      filter.$or = [
        { category: { $in: normalizedCategories } },
        { categories: { $in: normalizedCategories } },
      ];
    }

    const docs = await Product.find(filter)
      .select(
        "title slug category categories description seoDescription price compare_at_price stock_status primaryImage gallery shopify_images shopify_updated_at updatedAt createdAt priority"
      )
      .sort({ priority: -1, createdAt: -1, _id: -1 })
      .lean();

    return docs.map((doc) => {
      const images =
        doc.gallery && doc.gallery.length > 0
          ? doc.gallery
          : doc.shopify_images ?? [];
      const image = doc.primaryImage || images[0] || "";
      const effectiveUpdatedAt =
        doc.shopify_updated_at || doc.updatedAt || doc.createdAt || new Date();

      return {
        title: doc.title,
        slug: doc.slug,
        category: doc.category || "games",
        categories:
          doc.categories && doc.categories.length > 0
            ? doc.categories
            : [doc.category || "games"],
        shortDescription: stripHtml(doc.seoDescription || doc.description, 150),
        price: toDisplayPrice(doc.price),
        compareAtPrice:
          typeof doc.compare_at_price === "number" && doc.compare_at_price > 0
            ? toDisplayPrice(doc.compare_at_price)
            : null,
        stockStatus: doc.stock_status ?? "in_stock",
        image,
        updatedAt: new Date(effectiveUpdatedAt).toISOString(),
        priority: doc.priority ?? 0,
      };
    });
  } catch (error) {
    console.error("[getLiveProductCards] Failed:", error);
    return [];
  }
}

/**
 * Full product query wrapped in React `cache()` so `generateMetadata` and the
 * page component share a single database lookup per request.
 */
export const getLiveProductBySlug = cache(
  async (slug: string): Promise<ProductDetailDTO | null> => {
    if (!process.env.MONGODB_URI || !slug) {
      return null;
    }

    try {
      await connectToDatabase();

      const doc = await Product.findOne({
        slug,
        ...ACTIVE_FILTER,
      }).lean();

      if (!doc) {
        return null;
      }

      const images =
        doc.gallery && doc.gallery.length > 0
          ? doc.gallery
          : doc.shopify_images ?? [];
      const primaryImage = doc.primaryImage || images[0] || "";
      const combinedImages = Array.from(
        new Set([primaryImage, ...images].filter(Boolean))
      );

      const variants: ProductVariantDTO[] = (doc.variants ?? []).map((v) => ({
        id: v.id,
        shopify_variant_id: v.shopify_variant_id,
        title: v.title,
        price: toDisplayPrice(v.price),
        compare_at_price:
          typeof v.compare_at_price === "number" && v.compare_at_price > 0
            ? toDisplayPrice(v.compare_at_price)
            : null,
        inventory_quantity: v.inventory_quantity ?? 0,
        stock_status: v.stock_status ?? "in_stock",
        sku: v.sku ?? "",
        selectedOptions: (v.selectedOptions ?? []).map((opt) => ({
          name: opt.name,
          value: opt.value,
        })),
        image: v.image || primaryImage,
      }));

      const effectiveUpdatedAt =
        doc.shopify_updated_at || doc.updatedAt || doc.createdAt || new Date();

      const shortDescription = stripHtml(
        doc.seoDescription || doc.description,
        160
      );

      return {
        id: String(doc._id),
        shopify_id: doc.shopify_id ?? "",
        shopify_variant_id:
          doc.shopify_variant_id || variants[0]?.shopify_variant_id || "",
        title: doc.title,
        slug: doc.slug,
        category: doc.category || "games",
        categories:
          doc.categories && doc.categories.length > 0
            ? doc.categories
            : [doc.category || "games"],
        price: toDisplayPrice(doc.price),
        compareAtPrice:
          typeof doc.compare_at_price === "number" && doc.compare_at_price > 0
            ? toDisplayPrice(doc.compare_at_price)
            : null,
        stockStatus: doc.stock_status ?? "in_stock",
        inventoryQuantity: doc.inventory_quantity ?? 0,
        seoTitle: doc.seoTitle || doc.title,
        seoDescription: doc.seoDescription || shortDescription,
        description: doc.description || "",
        shortDescription,
        features: doc.features ?? [],
        specs: (doc.specs ?? []).map((s) => ({
          label: s.label,
          value: s.value,
        })),
        options: (doc.options ?? []).map((o) => ({
          name: o.name,
          values: o.values ?? [],
        })),
        variants,
        primaryImage,
        images: combinedImages,
        updatedAt: new Date(effectiveUpdatedAt).toISOString(),
        priority: doc.priority ?? 0,
      };
    } catch (error) {
      console.error(`[getLiveProductBySlug:${slug}] Failed:`, error);
      return null;
    }
  }
);

/**
 * Lists distinct categories across active MongoDB products.
 */
export async function getLiveCategories(): Promise<CategorySummaryDTO[]> {
  if (!process.env.MONGODB_URI) {
    return [];
  }

  try {
    await connectToDatabase();

    const docs = await Product.find(ACTIVE_FILTER)
      .select("category categories")
      .lean();

    const counts = new Map<string, number>();
    for (const doc of docs) {
      const cats = new Set<string>(
        [doc.category, ...(doc.categories ?? [])]
          .map((c) => (c || "").trim().toLowerCase())
          .filter(Boolean)
      );
      for (const cat of cats) {
        counts.set(cat, (counts.get(cat) ?? 0) + 1);
      }
    }

    return Array.from(counts.entries())
      .map(([slug, count]) => ({
        slug,
        label: formatCategoryTitle(slug),
        count,
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  } catch (error) {
    console.error("[getLiveCategories] Failed:", error);
    return [];
  }
}

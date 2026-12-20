import connectToDatabase from "@/lib/mongodb";
import Product, {
  type ProductOption,
  type ProductStockStatus,
  type ProductVariant,
  type StockStatus,
} from "@/lib/models/Product";
import { getShopifyDomain } from "@/lib/shopifyAuth";

const SHOPIFY_ADMIN_API_VERSION = "2024-01";
const THROTTLE_THRESHOLD = 300;
const THROTTLE_DELAY_MS = 600;

const PRODUCTS_QUERY = `
  query SyncProducts($cursor: String, $query: String) {
    products(first: 50, after: $cursor, query: $query) {
      pageInfo {
        hasNextPage
        endCursor
      }
      edges {
        node {
          id
          title
          handle
          productType
          updatedAt
          descriptionHtml
          options {
            name
            values
          }
          variants(first: 100) {
            edges {
              node {
                id
                title
                price
                compareAtPrice
                inventoryQuantity
                availableForSale
                sku
                selectedOptions {
                  name
                  value
                }
                image {
                  url
                }
              }
            }
          }
          images(first: 10) {
            edges {
              node {
                url
              }
            }
          }
          collections(first: 5) {
            edges {
              node {
                title
                handle
              }
            }
          }
        }
      }
    }
  }
`;

interface ShopifyGraphQLVariant {
  id: string;
  title: string;
  price: string;
  compareAtPrice?: string | null;
  inventoryQuantity?: number | null;
  availableForSale?: boolean;
  sku?: string | null;
  selectedOptions?: Array<{ name: string; value: string }>;
  image?: { url?: string | null } | null;
}

interface ShopifyGraphQLProduct {
  id: string;
  title: string;
  handle: string;
  productType?: string | null;
  updatedAt: string;
  descriptionHtml?: string | null;
  options?: Array<{ name: string; values: string[] }>;
  variants: {
    edges: Array<{ node: ShopifyGraphQLVariant }>;
  };
  images: {
    edges: Array<{ node: { url: string } }>;
  };
  collections?: {
    edges: Array<{ node: { title: string; handle?: string } }>;
  };
}

interface ShopifyGraphQLResponse {
  data?: {
    products?: {
      pageInfo: {
        hasNextPage: boolean;
        endCursor: string | null;
      };
      edges: Array<{ node: ShopifyGraphQLProduct }>;
    };
  };
  errors?: Array<{ message: string }>;
  extensions?: {
    cost?: {
      throttleStatus?: {
        currentlyAvailable?: number;
      };
    };
  };
}

export interface SyncProductsResult {
  synced: number;
  created: number;
  updated: number;
  categories: string[];
  slugs: Array<{ category: string; slug: string }>;
}

const IGNORED_COLLECTION_HANDLES = new Set([
  "frontpage",
  "home-page",
  "all",
  "all-products",
]);

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function extractShopifyId(gid: string | number | undefined | null): string {
  if (gid === undefined || gid === null) return "";
  const str = String(gid).trim();
  if (!str) return "";
  return str.includes("/") ? str.split("/").pop() || str : str;
}

export function toMinorUnits(price: string | number | null | undefined): number {
  if (price === null || price === undefined || price === "") return 0;
  const numeric = typeof price === "number" ? price : Number.parseFloat(price);
  if (!Number.isFinite(numeric) || numeric < 0) return 0;
  return Math.round(numeric * 100);
}

export function slugifyCategory(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function computeVariantStockStatus(
  availableForSale?: boolean,
  inventoryQuantity?: number | null
): StockStatus {
  if (typeof availableForSale === "boolean") {
    return availableForSale ? "in_stock" : "out_of_stock";
  }
  return (inventoryQuantity ?? 0) > 0 ? "in_stock" : "out_of_stock";
}

function deriveCategoriesFromShopify(input: {
  productType?: string | null;
  collections?: Array<{ title?: string | null; handle?: string | null }>;
  title: string;
}): { primaryCategory: string; derivedCategories: string[] } {
  const collectionSlugs = (input.collections ?? [])
    .map((c) => slugifyCategory(c.handle || c.title))
    .filter((slug) => Boolean(slug) && !IGNORED_COLLECTION_HANDLES.has(slug));

  const productTypeSlug = slugifyCategory(input.productType);

  let primaryCategory = productTypeSlug || collectionSlugs[0] || "";

  if (!primaryCategory) {
    const lowerTitle = input.title.toLowerCase();
    if (lowerTitle.includes("puzzle")) {
      primaryCategory = "puzzles";
    } else if (lowerTitle.includes("card") || lowerTitle.includes("trivia")) {
      primaryCategory = "card-games";
    } else if (lowerTitle.includes("party")) {
      primaryCategory = "party-games";
    } else if (lowerTitle.includes("board")) {
      primaryCategory = "board-games";
    } else {
      primaryCategory = "games";
    }
  }

  const derivedSet = new Set<string>([
    primaryCategory,
    ...collectionSlugs,
    ...(productTypeSlug ? [productTypeSlug] : []),
  ]);

  return {
    primaryCategory,
    derivedCategories: Array.from(derivedSet).filter(Boolean),
  };
}

interface NormalizedProductPayload {
  shopify_id: string;
  shopify_variant_id: string;
  variants: ProductVariant[];
  options: ProductOption[];
  title: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  stock_status: ProductStockStatus;
  inventory_quantity: number;
  shopify_images: string[];
  shopify_updated_at: Date;
  description: string;
  primaryCategory: string;
  derivedCategories: string[];
}

async function upsertNormalizedProduct(
  payload: NormalizedProductPayload
): Promise<{ isNew: boolean; category: string; slug: string }> {
  const existing = await Product.findOne({
    $or: [{ slug: payload.slug }, { shopify_id: payload.shopify_id }],
  })
    .select(
      "category categories description primaryImage gallery seoTitle seoDescription features specs isHidden priority shopify_updated_at"
    )
    .lean();

  const existingCategories = Array.isArray(existing?.categories)
    ? existing.categories.filter(Boolean)
    : [];

  // Preserve any existing multi-collection categories already assigned in MongoDB;
  // only fall back to the synced category when none exist yet.
  const categoriesToStore =
    existingCategories.length > 0
      ? existingCategories
      : [payload.primaryCategory];

  const categoryToStore = existing?.category || payload.primaryCategory;

  const shopifyChanged =
    !existing ||
    !existing.shopify_updated_at ||
    new Date(existing.shopify_updated_at).getTime() !==
      payload.shopify_updated_at.getTime();

  const now = new Date();
  const setFields: Record<string, unknown> = {
    shopify_id: payload.shopify_id,
    shopify_variant_id: payload.shopify_variant_id,
    variants: payload.variants,
    options: payload.options,
    title: payload.title,
    slug: payload.slug,
    price: payload.price,
    compare_at_price: payload.compare_at_price,
    stock_status: payload.stock_status,
    inventory_quantity: payload.inventory_quantity,
    shopify_images: payload.shopify_images,
    shopify_updated_at: payload.shopify_updated_at,
    category: categoryToStore,
    categories: categoriesToStore,
    description: payload.description || existing?.description || "",
  };

  if (!existing?.primaryImage && payload.shopify_images[0]) {
    setFields.primaryImage = payload.shopify_images[0];
  }

  if (shopifyChanged) {
    setFields.updatedAt = now;
  }

  await Product.findOneAndUpdate(
    { slug: payload.slug },
    {
      $set: setFields,
      $setOnInsert: {
        createdAt: now,
        isHidden: false,
        priority: 0,
        features: [],
        specs: [],
        gallery: [],
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      timestamps: false,
    }
  );

  return {
    isNew: !existing,
    category: categoryToStore,
    slug: payload.slug,
  };
}

function normalizeGraphQLProduct(
  sp: ShopifyGraphQLProduct
): NormalizedProductPayload {
  const shopifyId = extractShopifyId(sp.id);
  const shopifyImages = (sp.images?.edges ?? [])
    .map((e) => e.node?.url)
    .filter((url): url is string => Boolean(url));

  const variants: ProductVariant[] = (sp.variants?.edges ?? []).map(({ node }) => {
    const variantId = extractShopifyId(node.id);
    const inventoryQty = Number.isFinite(node.inventoryQuantity)
      ? Number(node.inventoryQuantity)
      : 0;
    const stockStatus = computeVariantStockStatus(
      node.availableForSale,
      inventoryQty
    );

    return {
      id: variantId,
      shopify_variant_id: variantId,
      title: node.title || "Default Title",
      price: toMinorUnits(node.price),
      compare_at_price: node.compareAtPrice
        ? toMinorUnits(node.compareAtPrice)
        : null,
      inventory_quantity: inventoryQty,
      stock_status: stockStatus,
      sku: node.sku ?? "",
      selectedOptions: (node.selectedOptions ?? []).map((opt) => ({
        name: opt.name,
        value: opt.value,
      })),
      image: node.image?.url || shopifyImages[0] || "",
    };
  });

  const primaryVariant = variants[0];
  const totalInventory = variants.reduce(
    (sum, v) => sum + (v.inventory_quantity || 0),
    0
  );
  const hasInStockVariant = variants.some((v) => v.stock_status === "in_stock");

  const { primaryCategory, derivedCategories } = deriveCategoriesFromShopify({
    productType: sp.productType,
    collections: (sp.collections?.edges ?? []).map((e) => e.node),
    title: sp.title,
  });

  return {
    shopify_id: shopifyId,
    shopify_variant_id: primaryVariant?.shopify_variant_id || "",
    variants,
    options: (sp.options ?? []).map((opt) => ({
      name: opt.name,
      values: opt.values ?? [],
    })),
    title: sp.title,
    slug: sp.handle,
    price: primaryVariant?.price ?? 0,
    compare_at_price: primaryVariant?.compare_at_price ?? null,
    stock_status: hasInStockVariant ? "in_stock" : "out_of_stock",
    inventory_quantity: totalInventory,
    shopify_images: shopifyImages,
    shopify_updated_at: sp.updatedAt ? new Date(sp.updatedAt) : new Date(),
    description: sp.descriptionHtml ?? "",
    primaryCategory,
    derivedCategories,
  };
}

/**
 * Syncs all Shopify products via the Admin GraphQL API (2024-01) into MongoDB.
 */
export async function syncShopifyProducts(): Promise<SyncProductsResult> {
  const storeDomain = getShopifyDomain();
  const adminToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;

  if (!storeDomain) {
    throw new Error("SHOPIFY_STORE_DOMAIN environment variable is not defined");
  }
  if (!adminToken) {
    throw new Error(
      "SHOPIFY_ADMIN_ACCESS_TOKEN environment variable is not defined"
    );
  }

  await connectToDatabase();

  const endpoint = `https://${storeDomain}/admin/api/${SHOPIFY_ADMIN_API_VERSION}/graphql.json`;

  let cursor: string | null = null;
  let hasNextPage = true;
  let synced = 0;
  let created = 0;
  let updated = 0;
  const touchedCategories = new Set<string>();
  const touchedSlugs: Array<{ category: string; slug: string }> = [];
  const syncQuery =
    process.env.SHOPIFY_SYNC_QUERY?.trim() ||
    (storeDomain === "fashiondux.myshopify.com" ? "vendor:Mindovo" : undefined);

  while (hasNextPage) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": adminToken,
      },
      body: JSON.stringify({
        query: PRODUCTS_QUERY,
        variables: { cursor, ...(syncQuery ? { query: syncQuery } : {}) },
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(
        `Shopify Admin GraphQL error (${res.status}): ${text.slice(0, 500)}`
      );
    }

    const jsonRes = (await res.json()) as ShopifyGraphQLResponse;

    if (jsonRes.errors && jsonRes.errors.length > 0) {
      throw new Error(
        `Shopify GraphQL query errors: ${jsonRes.errors
          .map((e) => e.message)
          .join("; ")}`
      );
    }

    const productsConnection = jsonRes.data?.products;
    const edges = productsConnection?.edges ?? [];

    for (const edge of edges) {
      const normalized = normalizeGraphQLProduct(edge.node);
      const outcome = await upsertNormalizedProduct(normalized);
      synced += 1;
      if (outcome.isNew) {
        created += 1;
      } else {
        updated += 1;
      }
      touchedCategories.add(outcome.category);
      touchedSlugs.push({ category: outcome.category, slug: outcome.slug });
    }

    hasNextPage = Boolean(productsConnection?.pageInfo?.hasNextPage);
    cursor = productsConnection?.pageInfo?.endCursor ?? null;

    const available =
      jsonRes.extensions?.cost?.throttleStatus?.currentlyAvailable;
    if (hasNextPage && typeof available === "number" && available < THROTTLE_THRESHOLD) {
      await sleep(THROTTLE_DELAY_MS);
    }
  }

  return {
    synced,
    created,
    updated,
    categories: Array.from(touchedCategories),
    slugs: touchedSlugs,
  };
}

export interface ShopifyRestWebhookProduct {
  id: number | string;
  title: string;
  handle: string;
  product_type?: string | null;
  updated_at?: string;
  body_html?: string | null;
  status?: string;
  options?: Array<{ name: string; values: string[] }>;
  variants?: Array<{
    id: number | string;
    title: string;
    price: string;
    compare_at_price?: string | null;
    inventory_quantity?: number | null;
    inventory_management?: string | null;
    inventory_policy?: string | null;
    sku?: string | null;
    option1?: string | null;
    option2?: string | null;
    option3?: string | null;
    image_id?: number | string | null;
  }>;
  images?: Array<{
    id?: number | string;
    src: string;
  }>;
}

/**
 * Normalizes and upserts a single Shopify product from a REST webhook payload
 * (`products/create` or `products/update`).
 */
export async function upsertShopifyProductFromWebhook(
  sp: ShopifyRestWebhookProduct
): Promise<{ isNew: boolean; category: string; slug: string }> {
  await connectToDatabase();

  const shopifyId = extractShopifyId(sp.id);
  const imageMap = new Map<string, string>();
  const shopifyImages: string[] = [];

  for (const img of sp.images ?? []) {
    if (img.src) {
      shopifyImages.push(img.src);
      if (img.id !== undefined && img.id !== null) {
        imageMap.set(extractShopifyId(img.id), img.src);
      }
    }
  }

  const optionNames = (sp.options ?? []).map((o) => o.name);

  const variants: ProductVariant[] = (sp.variants ?? []).map((v) => {
    const variantId = extractShopifyId(v.id);
    const qty = Number.isFinite(v.inventory_quantity)
      ? Number(v.inventory_quantity)
      : 0;
    const isUntrackedOrContinue =
      !v.inventory_management || v.inventory_policy === "continue";
    const availableForSale = isUntrackedOrContinue || qty > 0;

    const selectedOptions: Array<{ name: string; value: string }> = [];
    const optionVals = [v.option1, v.option2, v.option3];
    optionVals.forEach((val, idx) => {
      if (val && optionNames[idx]) {
        selectedOptions.push({ name: optionNames[idx], value: val });
      }
    });

    const variantImage =
      (v.image_id ? imageMap.get(extractShopifyId(v.image_id)) : undefined) ||
      shopifyImages[0] ||
      "";

    return {
      id: variantId,
      shopify_variant_id: variantId,
      title: v.title || "Default Title",
      price: toMinorUnits(v.price),
      compare_at_price: v.compare_at_price
        ? toMinorUnits(v.compare_at_price)
        : null,
      inventory_quantity: qty,
      stock_status: availableForSale ? "in_stock" : "out_of_stock",
      sku: v.sku ?? "",
      selectedOptions,
      image: variantImage,
    };
  });

  const primaryVariant = variants[0];
  const totalInventory = variants.reduce(
    (sum, v) => sum + (v.inventory_quantity || 0),
    0
  );
  const hasInStockVariant = variants.some((v) => v.stock_status === "in_stock");

  const { primaryCategory, derivedCategories } = deriveCategoriesFromShopify({
    productType: sp.product_type,
    collections: [],
    title: sp.title,
  });

  const statusIsActive = !sp.status || sp.status === "active";

  return upsertNormalizedProduct({
    shopify_id: shopifyId,
    shopify_variant_id: primaryVariant?.shopify_variant_id || "",
    variants,
    options: (sp.options ?? []).map((opt) => ({
      name: opt.name,
      values: opt.values ?? [],
    })),
    title: sp.title,
    slug: sp.handle,
    price: primaryVariant?.price ?? 0,
    compare_at_price: primaryVariant?.compare_at_price ?? null,
    stock_status: !statusIsActive
      ? "out_of_stock"
      : hasInStockVariant
        ? "in_stock"
        : "out_of_stock",
    inventory_quantity: totalInventory,
    shopify_images: shopifyImages,
    shopify_updated_at: sp.updated_at ? new Date(sp.updated_at) : new Date(),
    description: sp.body_html ?? "",
    primaryCategory,
    derivedCategories,
  });
}

/**
 * Soft-deletes a Shopify product when a `products/delete` webhook fires.
 */
export async function markShopifyProductDeleted(
  shopifyIdRaw: string | number
): Promise<{ category?: string; slug?: string } | null> {
  await connectToDatabase();
  const shopifyId = extractShopifyId(shopifyIdRaw);
  if (!shopifyId) return null;

  const doc = await Product.findOneAndUpdate(
    { shopify_id: shopifyId },
    {
      $set: {
        stock_status: "deleted",
        isHidden: true,
        shopify_updated_at: new Date(),
      },
    },
    { returnDocument: "after" }
  )
    .select("category slug")
    .lean();

  if (!doc) return null;
  return { category: doc.category, slug: doc.slug };
}

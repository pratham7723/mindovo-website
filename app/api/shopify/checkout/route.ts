import { NextResponse } from "next/server";
import { getShopifyDomain } from "@/lib/shopifyAuth";

const STOREFRONT_API_VERSION = "2024-01";
const SITE_SOURCE_TAG = "mindovo";

const CART_CREATE_MUTATION = `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
      }
      userErrors {
        field
        message
      }
    }
  }
`;

interface CheckoutItemInput {
  variantId?: string | number;
  quantity?: number;
}

interface CheckoutRequestBody {
  variantId?: string | number;
  quantity?: number;
  items?: CheckoutItemInput[];
}

interface StorefrontCartResponse {
  data?: {
    cartCreate?: {
      cart?: {
        id: string;
        checkoutUrl: string;
      } | null;
      userErrors?: Array<{
        field?: string[] | null;
        message: string;
      }>;
    };
  };
  errors?: Array<{ message: string }>;
}

function normalizeVariantGid(variantId: string | number): string {
  const raw = String(variantId).trim();
  if (raw.startsWith("gid://shopify/ProductVariant/")) {
    return raw;
  }
  const numericId = raw.includes("/") ? raw.split("/").pop() || raw : raw;
  return `gid://shopify/ProductVariant/${numericId}`;
}

export async function POST(request: Request) {
  const shopifyDomain = getShopifyDomain();
  const storefrontToken = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

  if (!shopifyDomain || !storefrontToken) {
    return NextResponse.json(
      { error: "Shopify Storefront API is not configured" },
      { status: 500 }
    );
  }

  let body: CheckoutRequestBody;
  try {
    body = (await request.json()) as CheckoutRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body" },
      { status: 400 }
    );
  }

  const rawItems: CheckoutItemInput[] = Array.isArray(body.items)
    ? body.items
    : body.variantId
      ? [{ variantId: body.variantId, quantity: body.quantity ?? 1 }]
      : [];

  if (rawItems.length === 0) {
    return NextResponse.json(
      { error: "variantId or items array is required" },
      { status: 400 }
    );
  }

  const lines: Array<{ merchandiseId: string; quantity: number }> = [];
  for (const item of rawItems) {
    if (!item.variantId) {
      return NextResponse.json(
        { error: "Every checkout item must include a variantId" },
        { status: 400 }
      );
    }
    const qty = Number(item.quantity ?? 1);
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      return NextResponse.json(
        { error: "Quantity must be an integer between 1 and 99" },
        { status: 400 }
      );
    }
    lines.push({
      merchandiseId: normalizeVariantGid(item.variantId),
      quantity: qty,
    });
  }

  try {
    const endpoint = `https://${shopifyDomain}/api/${STOREFRONT_API_VERSION}/graphql.json`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": storefrontToken,
      },
      body: JSON.stringify({
        query: CART_CREATE_MUTATION,
        variables: {
          input: {
            attributes: [{ key: "source", value: SITE_SOURCE_TAG }],
            lines,
          },
        },
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json(
        { error: `Shopify Storefront API error (${res.status})`, details: text },
        { status: 502 }
      );
    }

    const responseBody = (await res.json()) as StorefrontCartResponse;

    if (responseBody.errors && responseBody.errors.length > 0) {
      return NextResponse.json(
        {
          error: responseBody.errors.map((e) => e.message).join("; "),
        },
        { status: 400 }
      );
    }

    const cartCreate = responseBody.data?.cartCreate;
    if (cartCreate?.userErrors && cartCreate.userErrors.length > 0) {
      return NextResponse.json(
        {
          error: cartCreate.userErrors.map((e) => e.message).join("; "),
          userErrors: cartCreate.userErrors,
        },
        { status: 400 }
      );
    }

    const checkoutUrl = cartCreate?.cart?.checkoutUrl;
    if (!checkoutUrl) {
      return NextResponse.json(
        { error: "Shopify did not return a checkoutUrl" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      checkoutUrl,
      cartId: cartCreate?.cart?.id,
    });
  } catch (error) {
    console.error("[Shopify Checkout] Error:", error);
    return NextResponse.json(
      {
        error: "Failed to create Shopify checkout",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

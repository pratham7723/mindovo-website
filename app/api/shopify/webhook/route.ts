import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import Order, { type OrderStatus } from "@/lib/models/Order";
import { verifyShopifyWebhookHmac } from "@/lib/shopifyAuth";
import {
  extractShopifyId,
  markShopifyProductDeleted,
  toMinorUnits,
  upsertShopifyProductFromWebhook,
  type ShopifyRestWebhookProduct,
} from "@/lib/shopifySync";
import { revalidateCatalog } from "@/lib/revalidate";

interface ShopifyWebhookOrderPayload {
  id: number | string;
  checkout_id?: number | string | null;
  checkout_token?: string | null;
  order_number?: number | string | null;
  name?: string | null;
  total_price?: string | number | null;
  currency?: string | null;
  financial_status?: string | null;
  cancelled_at?: string | null;
  email?: string | null;
  contact_email?: string | null;
  phone?: string | null;
  customer?: {
    first_name?: string | null;
    last_name?: string | null;
    email?: string | null;
    phone?: string | null;
  } | null;
  shipping_address?: {
    name?: string;
    first_name?: string;
    last_name?: string;
    address1?: string;
    address2?: string;
    city?: string;
    province?: string;
    country?: string;
    zip?: string;
    phone?: string;
  } | null;
  line_items?: Array<{
    product_id?: number | string | null;
    variant_id?: number | string | null;
    title?: string;
    variant_title?: string | null;
    sku?: string | null;
    quantity?: number;
    price?: string | number;
  }>;
  payment_gateway_names?: string[];
}

function mapOrderStatus(
  topic: string,
  financialStatus?: string | null,
  cancelledAt?: string | null
): OrderStatus {
  if (cancelledAt || financialStatus === "voided" || financialStatus === "refunded") {
    return "failed";
  }
  if (
    topic === "orders/paid" ||
    financialStatus === "paid" ||
    financialStatus === "partially_paid"
  ) {
    return "paid";
  }
  return "created";
}

export async function POST(request: Request) {
  const hmacHeader = request.headers.get("x-shopify-hmac-sha256");
  const topic = (request.headers.get("x-shopify-topic") || "").toLowerCase();

  let rawBody = "";
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!verifyShopifyWebhookHmac(rawBody, hmacHeader)) {
    return NextResponse.json({ error: "Invalid webhook HMAC" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Malformed JSON payload" }, { status: 400 });
  }

  try {
    switch (topic) {
      case "products/create":
      case "products/update": {
        const productPayload = payload as ShopifyRestWebhookProduct;
        if (!productPayload?.id || !productPayload?.handle) {
          return NextResponse.json(
            { error: "Missing product id or handle" },
            { status: 400 }
          );
        }
        const res = await upsertShopifyProductFromWebhook(productPayload);
        revalidateCatalog({
          categories: [res.category],
          slugs: [{ category: res.category, slug: res.slug }],
        });
        return NextResponse.json({ ok: true, topic, slug: res.slug });
      }

      case "products/delete": {
        const deletePayload = payload as { id?: number | string };
        if (!deletePayload?.id) {
          return NextResponse.json(
            { error: "Missing product id" },
            { status: 400 }
          );
        }
        const deleted = await markShopifyProductDeleted(deletePayload.id);
        revalidateCatalog(
          deleted?.category && deleted?.slug
            ? {
                categories: [deleted.category],
                slugs: [{ category: deleted.category, slug: deleted.slug }],
              }
            : {}
        );
        return NextResponse.json({ ok: true, topic });
      }

      case "orders/create":
      case "orders/paid": {
        const orderPayload = payload as ShopifyWebhookOrderPayload;
        if (!orderPayload?.id) {
          return NextResponse.json(
            { error: "Missing order id" },
            { status: 400 }
          );
        }

        await connectToDatabase();

        const checkoutId = String(
          orderPayload.checkout_id ||
            orderPayload.checkout_token ||
            orderPayload.id
        );
        const orderNumber =
          orderPayload.order_number !== undefined &&
          orderPayload.order_number !== null
            ? String(orderPayload.order_number)
            : orderPayload.name || undefined;

        const customerName =
          [
            orderPayload.customer?.first_name,
            orderPayload.customer?.last_name,
          ]
            .filter(Boolean)
            .join(" ")
            .trim() ||
          orderPayload.shipping_address?.name ||
          undefined;

        const lineItems = (orderPayload.line_items ?? []).map((item) => ({
          shopify_product_id: extractShopifyId(item.product_id) || undefined,
          shopify_variant_id: extractShopifyId(item.variant_id) || undefined,
          title: item.title || "Item",
          variant_title: item.variant_title || undefined,
          sku: item.sku || undefined,
          quantity: Number(item.quantity) || 1,
          price: toMinorUnits(item.price),
        }));

        const orderDoc = {
          checkout_id: checkoutId,
          ...(orderNumber ? { order_number: orderNumber } : {}),
          payment_id: extractShopifyId(orderPayload.id),
          amount: toMinorUnits(orderPayload.total_price),
          currency: orderPayload.currency || "INR",
          status: mapOrderStatus(
            topic,
            orderPayload.financial_status,
            orderPayload.cancelled_at
          ),
          customer_email:
            orderPayload.email ||
            orderPayload.contact_email ||
            orderPayload.customer?.email ||
            undefined,
          customer_phone:
            orderPayload.phone ||
            orderPayload.customer?.phone ||
            orderPayload.shipping_address?.phone ||
            undefined,
          customer_name: customerName,
          shipping_address: orderPayload.shipping_address ?? undefined,
          line_items: lineItems,
        };

        await Order.findOneAndUpdate(
          { checkout_id: checkoutId },
          { $set: orderDoc },
          { upsert: true, returnDocument: "after" }
        );

        return NextResponse.json({ ok: true, topic, checkout_id: checkoutId });
      }

      default:
        return NextResponse.json({ ok: true, ignored: true, topic });
    }
  } catch (error) {
    console.error(`[Shopify Webhook:${topic}] Error:`, error);
    return NextResponse.json(
      {
        error: "Webhook processing failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

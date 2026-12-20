import { NextResponse } from "next/server";
import { verifyBearerToken } from "@/lib/shopifyAuth";
import { syncShopifyProducts } from "@/lib/shopifySync";
import { revalidateCatalog } from "@/lib/revalidate";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authorized = verifyBearerToken(request, [process.env.CRON_SECRET]);

  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await syncShopifyProducts();
    revalidateCatalog({
      categories: result.categories,
      slugs: result.slugs,
    });

    return NextResponse.json({
      ok: true,
      synced: result.synced,
      created: result.created,
      updated: result.updated,
      categories: result.categories,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[Cron Shopify Sync] Failed:", error);
    return NextResponse.json(
      {
        error: "Scheduled Shopify sync failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

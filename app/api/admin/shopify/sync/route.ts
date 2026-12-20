import { NextResponse } from "next/server";
import { verifyBearerToken } from "@/lib/shopifyAuth";
import { syncShopifyProducts } from "@/lib/shopifySync";
import { revalidateCatalog } from "@/lib/revalidate";

export async function POST(request: Request) {
  const authorized = verifyBearerToken(request, [
    process.env.ADMIN_SECRET,
    process.env.CRON_SECRET,
  ]);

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
    });
  } catch (error) {
    console.error("[Admin Shopify Sync] Failed:", error);
    return NextResponse.json(
      {
        error: "Shopify product sync failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

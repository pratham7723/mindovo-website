import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getShopifyDomain, isValidShopifyDomain } from "@/lib/shopifyAuth";

const OAUTH_SCOPES = "read_products,read_inventory,write_products";

export async function GET(request: NextRequest) {
  const clientId = process.env.SHOPIFY_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json(
      { error: "SHOPIFY_CLIENT_ID is not configured" },
      { status: 500 }
    );
  }

  const shopParam = request.nextUrl.searchParams.get("shop");
  const shop = getShopifyDomain(shopParam);

  if (!shop || !isValidShopifyDomain(shop)) {
    return NextResponse.json(
      { error: "Invalid or missing Shopify store domain" },
      { status: 400 }
    );
  }

  const state = crypto.randomBytes(16).toString("hex");
  const redirectUri = `${request.nextUrl.origin}/api/shopify/callback`;

  const authUrl = new URL(`https://${shop}/admin/oauth/authorize`);
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("scope", OAUTH_SCOPES);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(authUrl.toString());
  response.cookies.set("shopify_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/shopify/callback",
    maxAge: 600,
  });

  return response;
}

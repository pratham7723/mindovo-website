import { NextRequest, NextResponse } from "next/server";
import {
  getShopifyDomain,
  isValidShopifyDomain,
  verifyShopifyOAuthHmac,
} from "@/lib/shopifyAuth";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const shop = getShopifyDomain(searchParams.get("shop"));

  const expectedState = request.cookies.get("shopify_oauth_state")?.value;
  if (!state || !expectedState || state !== expectedState) {
    return NextResponse.json(
      { error: "Invalid OAuth state parameter" },
      { status: 403 }
    );
  }

  if (!shop || !isValidShopifyDomain(shop)) {
    return NextResponse.json(
      { error: "Invalid Shopify store domain" },
      { status: 400 }
    );
  }

  if (!code) {
    return NextResponse.json(
      { error: "Missing OAuth authorization code" },
      { status: 400 }
    );
  }

  if (!verifyShopifyOAuthHmac(searchParams)) {
    return NextResponse.json(
      { error: "HMAC verification failed" },
      { status: 401 }
    );
  }

  const clientId = process.env.SHOPIFY_CLIENT_ID;
  const clientSecret = process.env.SHOPIFY_WEBHOOK_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { error: "Shopify OAuth credentials are not configured" },
      { status: 500 }
    );
  }

  const tokenRes = await fetch(`https://${shop}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
    }),
    cache: "no-store",
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text();
    return NextResponse.json(
      { error: "Failed to exchange Shopify OAuth code", details: errText },
      { status: 502 }
    );
  }

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    scope?: string;
  };

  const response = NextResponse.json({
    ok: true,
    shop,
    scope: tokenData.scope,
    access_token: tokenData.access_token,
    note: "Copy access_token into SHOPIFY_ADMIN_ACCESS_TOKEN in your environment variables.",
  });

  response.cookies.delete({
    name: "shopify_oauth_state",
    path: "/api/shopify/callback",
  });

  return response;
}

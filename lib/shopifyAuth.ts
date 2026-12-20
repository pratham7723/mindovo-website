import crypto from "node:crypto";

export function getShopifyDomain(shopOverride?: string | null): string {
  const raw = shopOverride || process.env.SHOPIFY_STORE_DOMAIN || "";
  return raw
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
}

export function isValidShopifyDomain(shop: string): boolean {
  return /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(shop);
}

function timingSafeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyShopifyWebhookHmac(
  rawBody: string | Buffer,
  hmacHeader: string | null
): boolean {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!secret || !hmacHeader) {
    return false;
  }

  const digest = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("base64");

  return timingSafeEqualStrings(digest, hmacHeader.trim());
}

export function verifyShopifyOAuthHmac(searchParams: URLSearchParams): boolean {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
  const hmac = searchParams.get("hmac");
  if (!secret || !hmac) {
    return false;
  }

  const entries: Array<[string, string]> = [];
  searchParams.forEach((value, key) => {
    if (key !== "hmac" && key !== "signature") {
      entries.push([key, value]);
    }
  });

  entries.sort(([a], [b]) => a.localeCompare(b));
  const message = entries.map(([k, v]) => `${k}=${v}`).join("&");

  const digest = crypto
    .createHmac("sha256", secret)
    .update(message)
    .digest("hex");

  return timingSafeEqualStrings(digest, hmac);
}

export function verifyBearerToken(
  request: Request,
  candidateSecrets: Array<string | undefined>
): boolean {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return false;
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    return false;
  }

  const validSecrets = candidateSecrets.filter(
    (s): s is string => typeof s === "string" && s.length > 0
  );
  if (validSecrets.length === 0) {
    return false;
  }

  return validSecrets.some((secret) => timingSafeEqualStrings(token, secret));
}

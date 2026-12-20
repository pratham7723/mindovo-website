"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Check, Loader2, ShoppingBag, ShieldCheck, Truck } from "lucide-react";
import type {
  ProductDetailDTO,
  ProductVariantDTO,
} from "@/lib/data/fetchProducts";

interface ProductDetailClientProps {
  product: ProductDetailDTO;
}

function formatInrClient(amount: number): string {
  const hasDecimals = Math.round(amount * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(amount);
}

function sanitizeDescriptionHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

export default function ProductDetailClient({
  product,
}: ProductDetailClientProps) {
  const fallbackVariant: ProductVariantDTO = useMemo(
    () =>
      product.variants[0] ?? {
        id: product.shopify_variant_id || product.id,
        shopify_variant_id: product.shopify_variant_id || product.id,
        title: "Default Title",
        price: product.price,
        compare_at_price: product.compareAtPrice,
        inventory_quantity: product.inventoryQuantity,
        stock_status:
          product.stockStatus === "out_of_stock" ? "out_of_stock" : "in_stock",
        sku: "",
        selectedOptions: [],
        image: product.primaryImage,
      },
    [product]
  );

  const searchParams = useSearchParams();
  const initialVariantFromUrl = searchParams.get("variant");
  const initialVariant =
    (initialVariantFromUrl
      ? product.variants.find(
          (v) =>
            v.shopify_variant_id === initialVariantFromUrl ||
            v.id === initialVariantFromUrl
        )
      : undefined) ?? fallbackVariant;

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    initialVariant.shopify_variant_id || initialVariant.id
  );
  const [activeImage, setActiveImage] = useState<string>(
    initialVariant.image || product.primaryImage || product.images[0] || ""
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const selectedVariant = useMemo(() => {
    return (
      product.variants.find(
        (v) =>
          v.shopify_variant_id === selectedVariantId ||
          v.id === selectedVariantId
      ) ?? fallbackVariant
    );
  }, [product.variants, selectedVariantId, fallbackVariant]);

  const handleSelectVariant = (variantId: string) => {
    setSelectedVariantId(variantId);
    setCheckoutError(null);

    const matched = product.variants.find(
      (v) => v.shopify_variant_id === variantId || v.id === variantId
    );
    if (matched?.image) {
      setActiveImage(matched.image);
    }

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      params.set("variant", variantId);
      const nextUrl = `${window.location.pathname}?${params.toString()}`;
      window.history.replaceState(null, "", nextUrl);
    }
  };

  const activePrice = selectedVariant.price;
  const activeCompareAtPrice = selectedVariant.compare_at_price;
  const isOutOfStock =
    product.stockStatus === "out_of_stock" ||
    selectedVariant.stock_status === "out_of_stock";

  const hasDiscount =
    activeCompareAtPrice !== null && activeCompareAtPrice > activePrice;
  const discountPercent = hasDiscount && activeCompareAtPrice
    ? Math.round(
        ((activeCompareAtPrice - activePrice) / activeCompareAtPrice) * 100
      )
    : 0;

  const galleryImages = useMemo(() => {
    const list = [...product.images];
    for (const v of product.variants) {
      if (v.image && !list.includes(v.image)) {
        list.push(v.image);
      }
    }
    return list;
  }, [product.images, product.variants]);

  const handleBuyNow = async () => {
    if (isOutOfStock || isCheckingOut) return;

    const variantIdForCheckout =
      selectedVariant.shopify_variant_id || selectedVariant.id;
    if (!variantIdForCheckout) {
      setCheckoutError("No checkout variant is available for this product.");
      return;
    }

    setIsCheckingOut(true);
    setCheckoutError(null);

    try {
      const res = await fetch("/api/shopify/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId: variantIdForCheckout,
          quantity,
        }),
      });

      const data = (await res.json()) as {
        checkoutUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.checkoutUrl) {
        throw new Error(data.error || "Unable to initiate Shopify checkout");
      }

      window.location.href = data.checkoutUrl;
    } catch (error) {
      setCheckoutError(
        error instanceof Error
          ? error.message
          : "Checkout failed. Please try again."
      );
      setIsCheckingOut(false);
    }
  };

  const showVariantControls =
    product.variants.length > 1 ||
    (product.variants.length === 1 &&
      product.variants[0].title !== "Default Title");

  const sanitizedDescription = useMemo(
    () => sanitizeDescriptionHtml(product.description),
    [product.description]
  );

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: Product Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-white border border-brand-text/10 shadow-lg">
            {activeImage ? (
              <Image
                src={activeImage}
                alt={product.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-4"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-sm font-display font-bold uppercase tracking-widest text-brand-text/40">
                {product.title}
              </div>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="grid grid-cols-5 gap-3">
              {galleryImages.map((imgUrl) => {
                const isSelected = imgUrl === activeImage;
                return (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`relative aspect-square rounded-2xl overflow-hidden bg-white border-2 transition-all cursor-pointer ${
                      isSelected
                        ? "border-puzzle-blue shadow-md"
                        : "border-brand-text/10 hover:border-brand-text/30"
                    }`}
                  >
                    <Image
                      src={imgUrl}
                      alt={`${product.title} preview`}
                      fill
                      sizes="120px"
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Product Info, Variants & Checkout */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <span className="text-[10px] font-display font-black tracking-[0.35em] text-puzzle-blue uppercase">
              {product.category.replace(/-/g, " ")}
            </span>
            <h1 className="text-3xl md:text-5xl font-display font-black text-brand-text mt-2 tracking-tight leading-tight">
              {product.title}
            </h1>
          </div>

          {/* Pricing & Stock Status */}
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-3xl font-display font-black text-brand-text">
              {formatInrClient(activePrice)}
            </span>
            {hasDiscount && activeCompareAtPrice !== null && (
              <>
                <span className="text-lg text-brand-text/45 line-through">
                  {formatInrClient(activeCompareAtPrice)}
                </span>
                <span className="text-xs font-display font-black uppercase tracking-wider bg-puzzle-green/10 text-puzzle-green px-3 py-1 rounded-full">
                  Save {discountPercent}%
                </span>
              </>
            )}
            <span
              className={`ml-auto text-xs font-display font-black uppercase tracking-widest px-3.5 py-1.5 rounded-full ${
                isOutOfStock
                  ? "bg-puzzle-red/10 text-puzzle-red"
                  : "bg-puzzle-green/10 text-puzzle-green"
              }`}
            >
              {isOutOfStock ? "Out of Stock" : "In Stock"}
            </span>
          </div>

          {/* Variant Selector: buttons (<= 8 variants) or <select> (> 8 variants) */}
          {showVariantControls && (
            <div className="space-y-3 pt-2 border-t border-brand-text/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-display font-black uppercase tracking-widest text-brand-text/70">
                  Select Option
                </span>
                {selectedVariant.sku && (
                  <span className="text-[11px] text-brand-text/50 font-mono">
                    SKU: {selectedVariant.sku}
                  </span>
                )}
              </div>

              {product.variants.length <= 8 ? (
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((variant) => {
                    const variantKey =
                      variant.shopify_variant_id || variant.id;
                    const isActive =
                      variantKey ===
                      (selectedVariant.shopify_variant_id ||
                        selectedVariant.id);
                    const variantOos = variant.stock_status === "out_of_stock";

                    return (
                      <button
                        key={variantKey}
                        type="button"
                        onClick={() => handleSelectVariant(variantKey)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-display font-bold transition-all border cursor-pointer ${
                          isActive
                            ? "bg-brand-text text-brand-bg border-brand-text shadow-sm"
                            : "bg-white text-brand-text border-brand-text/15 hover:border-brand-text/50"
                        } ${variantOos ? "opacity-60" : ""}`}
                      >
                        {variant.title}
                        {variantOos ? " (Out of Stock)" : ""}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <select
                  value={
                    selectedVariant.shopify_variant_id || selectedVariant.id
                  }
                  onChange={(e) => handleSelectVariant(e.target.value)}
                  aria-label="Select product variant"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-brand-text/15 text-sm font-medium text-brand-text focus:outline-none focus:border-puzzle-blue cursor-pointer"
                >
                  {product.variants.map((variant) => {
                    const variantKey =
                      variant.shopify_variant_id || variant.id;
                    return (
                      <option key={variantKey} value={variantKey}>
                        {variant.title} — {formatInrClient(variant.price)}
                        {variant.stock_status === "out_of_stock"
                          ? " (Out of Stock)"
                          : ""}
                      </option>
                    );
                  })}
                </select>
              )}
            </div>
          )}

          {/* Quantity & Buy Now Action */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="inline-flex items-center justify-between bg-white border border-brand-text/15 rounded-2xl px-3 py-2 sm:w-36">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1 || isOutOfStock}
                  aria-label="Decrease quantity"
                  className="w-8 h-8 rounded-lg hover:bg-brand-bg flex items-center justify-center font-bold text-brand-text disabled:opacity-35 cursor-pointer"
                >
                  -
                </button>
                <span className="text-sm font-display font-black text-brand-text">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  disabled={quantity >= 10 || isOutOfStock}
                  aria-label="Increase quantity"
                  className="w-8 h-8 rounded-lg hover:bg-brand-bg flex items-center justify-center font-bold text-brand-text disabled:opacity-35 cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={isOutOfStock || isCheckingOut}
                className="flex-1 inline-flex items-center justify-center gap-2.5 bg-brand-text text-brand-bg hover:bg-puzzle-blue disabled:bg-brand-text/30 disabled:cursor-not-allowed font-display text-xs font-black tracking-widest uppercase py-4 px-8 rounded-2xl shadow-lg transition-all duration-300 cursor-pointer"
              >
                {isCheckingOut ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Redirecting to Checkout...</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>{isOutOfStock ? "Out of Stock" : "Buy Now"}</span>
                  </>
                )}
              </button>
            </div>

            {checkoutError && (
              <p
                role="alert"
                className="text-xs font-medium text-puzzle-red bg-puzzle-red/5 border border-puzzle-red/20 rounded-xl px-4 py-2.5"
              >
                {checkoutError}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="flex items-center gap-2 text-xs text-brand-text/75 bg-white/70 rounded-xl p-3 border border-brand-text/5">
                <ShieldCheck className="w-4 h-4 text-puzzle-green shrink-0" />
                <span>Secure Shopify Checkout</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-brand-text/75 bg-white/70 rounded-xl p-3 border border-brand-text/5">
                <Truck className="w-4 h-4 text-puzzle-blue shrink-0" />
                <span>Dispatched Across India</span>
              </div>
            </div>
          </div>

          {/* Description */}
          {sanitizedDescription && (
            <div className="pt-6 border-t border-brand-text/10">
              <h2 className="text-xs font-display font-black uppercase tracking-widest text-brand-text/60 mb-3">
                About This Product
              </h2>
              <div
                className="blog-prose text-sm leading-relaxed"
                dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
              />
            </div>
          )}

          {/* Features */}
          {product.features.length > 0 && (
            <div className="pt-6 border-t border-brand-text/10">
              <h2 className="text-xs font-display font-black uppercase tracking-widest text-brand-text/60 mb-3">
                Highlights
              </h2>
              <ul className="space-y-2.5">
                {product.features.map((feature, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-brand-text/85"
                  >
                    <Check className="w-4 h-4 text-puzzle-green shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Specs */}
          {product.specs.length > 0 && (
            <div className="pt-6 border-t border-brand-text/10">
              <h2 className="text-xs font-display font-black uppercase tracking-widest text-brand-text/60 mb-3">
                Specifications
              </h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.specs.map((spec, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-xl p-3.5 border border-brand-text/10"
                  >
                    <dt className="text-[10px] font-display font-black uppercase tracking-widest text-brand-text/50">
                      {spec.label}
                    </dt>
                    <dd className="text-sm font-semibold text-brand-text mt-1">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

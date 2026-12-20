"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { products } from "@/data/products";
import type {
  ProductDetailDTO,
  ProductVariantDTO,
} from "@/lib/data/fetchProducts";
import ShopifyBuyButton from "@/components/shop/ShopifyBuyButton";
import {
  Puzzle,
  Box,
  Image as ImageIcon,
  Award,
  Heart,
  HelpCircle,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const SHOPIFY_JIGSAW_IMAGES = [
  "https://cdn.shopify.com/s/files/1/0648/3407/6843/files/81cs28ZSzXL._SL1500.jpg?v=1797771693",
  "https://cdn.shopify.com/s/files/1/0648/3407/6843/files/615xwjB3mWL._SL1500.jpg?v=1797771693",
  "https://cdn.shopify.com/s/files/1/0648/3407/6843/files/81fzeurB2-L._SL1500.jpg?v=1797771693",
  "https://cdn.shopify.com/s/files/1/0648/3407/6843/files/81Oj8ZCNdhL._SL1500.jpg?v=1797771693",
  "https://cdn.shopify.com/s/files/1/0648/3407/6843/files/81wJX0xIohL._SL1500.jpg?v=1797771693",
  "https://cdn.shopify.com/s/files/1/0648/3407/6843/files/91jHJQDiKPL._SL1500.jpg?v=1797771693",
  "https://cdn.shopify.com/s/files/1/0648/3407/6843/files/819C7XGMi8L._SL1500.jpg?v=1797771693",
  "https://cdn.shopify.com/s/files/1/0648/3407/6843/files/814_smRCfyL._SL1500.jpg?v=1797771693",
  "https://cdn.shopify.com/s/files/1/0648/3407/6843/files/81q_o7ZdFjL._SL1500.jpg?v=1797771693",
  "https://cdn.shopify.com/s/files/1/0648/3407/6843/files/81dxenJyxuL._SL1500.jpg?v=1797771693",
];

const FALLBACK_JIGSAW_VARIANTS: ProductVariantDTO[] = [
  {
    id: "49589327888555",
    shopify_variant_id: "49589327888555",
    title: "Martini",
    price: 699,
    compare_at_price: 1999,
    inventory_quantity: 100,
    stock_status: "in_stock",
    sku: "Min-300P-Martini",
    selectedOptions: [{ name: "Color", value: "Martini" }],
    image:
      "https://cdn.shopify.com/s/files/1/0648/3407/6843/files/81cs28ZSzXL._SL1500.jpg?v=1797771693",
  },
  {
    id: "49589327921323",
    shopify_variant_id: "49589327921323",
    title: "Chureito Pagoda",
    price: 699,
    compare_at_price: 1999,
    inventory_quantity: 100,
    stock_status: "in_stock",
    sku: "Min-300p-Pagoda",
    selectedOptions: [{ name: "Color", value: "chureito-pagoda" }],
    image:
      "https://cdn.shopify.com/s/files/1/0648/3407/6843/files/814_smRCfyL._SL1500.jpg?v=1797771693",
  },
  {
    id: "49589327986859",
    shopify_variant_id: "49589327986859",
    title: "Artwork",
    price: 699,
    compare_at_price: 1999,
    inventory_quantity: 100,
    stock_status: "in_stock",
    sku: "Min-300p-Art",
    selectedOptions: [{ name: "Color", value: "artwork" }],
    image:
      "https://cdn.shopify.com/s/files/1/0648/3407/6843/files/615xwjB3mWL._SL1500.jpg?v=1797771693",
  },
  {
    id: "49589328019627",
    shopify_variant_id: "49589328019627",
    title: "Italy",
    price: 699,
    compare_at_price: 1999,
    inventory_quantity: 100,
    stock_status: "in_stock",
    sku: "Min-300P-Italy",
    selectedOptions: [{ name: "Color", value: "italy" }],
    image:
      "https://cdn.shopify.com/s/files/1/0648/3407/6843/files/81q_o7ZdFjL._SL1500.jpg?v=1797771693",
  },
  {
    id: "49589327954091",
    shopify_variant_id: "49589327954091",
    title: "Wonders of World",
    price: 699,
    compare_at_price: 1999,
    inventory_quantity: 100,
    stock_status: "in_stock",
    sku: "Min-300p-Taj",
    selectedOptions: [{ name: "Color", value: "Wonders of world" }],
    image:
      "https://cdn.shopify.com/s/files/1/0648/3407/6843/files/81dxenJyxuL._SL1500.jpg?v=1797771693",
  },
];

function formatVariantLabel(title: string): string {
  return title
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatInr(amount: number): string {
  const hasDecimals = Math.round(amount * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(amount);
}

interface JigsawPuzzleSectionProps {
  shopifyProduct?: ProductDetailDTO | null;
}

export default function JigsawPuzzleSection({
  shopifyProduct,
}: JigsawPuzzleSectionProps) {
  const puzzle = products.find((p) => p.slug === "jigsaw-puzzle");
  const searchParams = useSearchParams();

  const variants = useMemo(
    () =>
      shopifyProduct?.variants && shopifyProduct.variants.length > 0
        ? shopifyProduct.variants
        : FALLBACK_JIGSAW_VARIANTS,
    [shopifyProduct]
  );

  const productImages = useMemo(() => {
    const base =
      shopifyProduct?.images && shopifyProduct.images.length > 0
        ? [...shopifyProduct.images]
        : [...SHOPIFY_JIGSAW_IMAGES];
    for (const v of variants) {
      if (v.image && !base.includes(v.image)) {
        base.push(v.image);
      }
    }
    return base;
  }, [shopifyProduct, variants]);

  const initialVariantFromUrl = searchParams.get("variant");
  const initialVariant =
    (initialVariantFromUrl
      ? variants.find(
          (v) =>
            v.shopify_variant_id === initialVariantFromUrl ||
            v.id === initialVariantFromUrl
        )
      : undefined) ?? variants[0];

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    initialVariant?.shopify_variant_id ||
      initialVariant?.id ||
      "49589327888555"
  );
  const [currentImageIndex, setCurrentImageIndex] = useState<number>(() => {
    if (initialVariant?.image) {
      const idx = productImages.indexOf(initialVariant.image);
      return idx >= 0 ? idx : 0;
    }
    return 0;
  });
  const [quantity, setQuantity] = useState<number>(1);
  const [isFlipped, setIsFlipped] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  if (!puzzle) return null;

  const activeVariant =
    variants.find(
      (v) =>
        v.shopify_variant_id === selectedVariantId || v.id === selectedVariantId
    ) ?? variants[0];

  const activePrice =
    activeVariant?.price ?? shopifyProduct?.price ?? puzzle.price ?? 699;
  const compareAtPrice =
    activeVariant?.compare_at_price ??
    shopifyProduct?.compareAtPrice ??
    puzzle.compareAtPrice ??
    1999;
  const isOutOfStock =
    shopifyProduct?.stockStatus === "out_of_stock" ||
    activeVariant?.stock_status === "out_of_stock";
  const hasDiscount = compareAtPrice !== null && compareAtPrice > activePrice;
  const discountPercent =
    hasDiscount && compareAtPrice
      ? Math.round(((compareAtPrice - activePrice) / compareAtPrice) * 100)
      : 0;

  const handleSelectVariant = (variant: ProductVariantDTO) => {
    const key = variant.shopify_variant_id || variant.id;
    setSelectedVariantId(key);
    setCheckoutError(null);

    if (variant.image) {
      const idx = productImages.indexOf(variant.image);
      if (idx >= 0) {
        setCurrentImageIndex(idx);
      }
    }

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      params.set("variant", key);
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}?${params.toString()}`
      );
    }
  };

  const nextImage = () =>
    setCurrentImageIndex((prev) => (prev + 1) % productImages.length);
  const prevImage = () =>
    setCurrentImageIndex(
      (prev) => (prev - 1 + productImages.length) % productImages.length
    );

  const specIcons: Record<string, React.ReactNode> = {
    Quantity: <Puzzle className="w-5 h-5 text-puzzle-blue" />,
    Dimensions: <ImageIcon className="w-5 h-5 text-puzzle-blue" />,
    Material: <Award className="w-5 h-5 text-puzzle-blue" />,
    Printing: <Award className="w-5 h-5 text-puzzle-blue" />,
    Difficulty: <Heart className="w-5 h-5 text-puzzle-blue" />,
    "Box Style": <Box className="w-5 h-5 text-puzzle-blue" />,
  };

  const featureItems = [
    {
      title: "300 Velvet-Touch Pieces",
      description:
        "Thick premium blueboard pieces that lock together with a satisfying, tactile click.",
      icon: <Puzzle className="w-6 h-6 text-white" />,
    },
    {
      title: "Anti-Glare Matte Print",
      description:
        "Vibrant colors printed with velvet matte coat. Zero reflection even under direct light.",
      icon: <ImageIcon className="w-6 h-6 text-white" />,
    },
    {
      title: "Reusable Display Base & Gift Box",
      description:
        "Includes a reusable display base and comes in a structured gift box ready for framing or gifting.",
      icon: <Box className="w-6 h-6 text-white" />,
    },
  ];

  return (
    <section
      id="jigsaw-puzzle"
      className="py-24 bg-brand-bg relative overflow-hidden"
    >
      {/* Decorative background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(17,17,17,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(17,17,17,0.01)_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">
        {/* Title Ticker */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[10px] font-display font-black tracking-[0.4em] text-puzzle-blue uppercase">
            Signature Puzzle
          </span>
          <h1 className="text-4xl md:text-5xl font-display font-black text-brand-text mt-3 tracking-tight">
            {shopifyProduct?.title || "Jigsaw Puzzle 300 Pieces - Artwork Puzzle"}
          </h1>
          <p className="text-base text-brand-text/85 mt-4 leading-relaxed">
            Discover a meditative puzzle experience designed to stimulate
            cognitive focus, promote mindfulness, and create bonding spaces.
          </p>
        </div>

        {/* Dynamic Presentation Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Shopify Product Gallery + Checkout Box */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="w-full max-w-[500px] bg-white p-4 rounded-3xl border border-brand-text/10 shadow-lg">
              <div className="mb-4 text-center">
                <span className="text-[10px] font-display font-black tracking-widest text-brand-text/70 uppercase">
                  Artwork Edition —{" "}
                  {formatVariantLabel(activeVariant?.title || "Martini")}
                </span>
              </div>

              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-brand-bg mb-4 group">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentImageIndex}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={productImages[currentImageIndex]}
                      alt={`Mindovo 300-Piece Jigsaw Puzzle — ${formatVariantLabel(
                        activeVariant?.title || "Artwork"
                      )}`}
                      fill
                      className="object-contain"
                      unoptimized
                    />
                  </motion.div>
                </AnimatePresence>

                <button
                  type="button"
                  onClick={prevImage}
                  aria-label="Previous image"
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-brand-text shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={nextImage}
                  aria-label="Next image"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-brand-text shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Thumbnails */}
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {productImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`relative w-16 h-12 shrink-0 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      currentImageIndex === idx
                        ? "border-puzzle-blue scale-105"
                        : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`Puzzle preview ${idx + 1}`}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Pricing, Artwork Variant Picker & Direct Shopify Checkout */}
            <div className="mt-6 w-full max-w-[500px] bg-white rounded-3xl border border-brand-text/10 p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-3xl font-display font-black text-brand-text">
                  {formatInr(activePrice)}
                </span>
                {hasDiscount && compareAtPrice && (
                  <>
                    <span className="text-base text-brand-text/45 line-through">
                      {formatInr(compareAtPrice)}
                    </span>
                    <span className="text-[10px] font-display font-black uppercase tracking-wider bg-puzzle-green/10 text-puzzle-green px-3 py-1 rounded-full">
                      {discountPercent}% OFF
                    </span>
                  </>
                )}
                <span
                  className={`ml-auto text-[10px] font-display font-black uppercase tracking-widest px-3 py-1 rounded-full ${
                    isOutOfStock
                      ? "bg-puzzle-red/10 text-puzzle-red"
                      : "bg-puzzle-green/10 text-puzzle-green"
                  }`}
                >
                  {isOutOfStock ? "Out of Stock" : "In Stock"}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-display font-black uppercase tracking-widest text-brand-text/65">
                    Select Artwork
                  </span>
                  {activeVariant?.sku && (
                    <span className="text-[11px] font-mono text-brand-text/45">
                      SKU: {activeVariant.sku}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {variants.map((variant) => {
                    const key = variant.shopify_variant_id || variant.id;
                    const isSelected = key === selectedVariantId;
                    const variantOos = variant.stock_status === "out_of_stock";

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleSelectVariant(variant)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-display font-bold border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-puzzle-blue text-white border-puzzle-blue shadow-sm"
                            : "bg-brand-bg/50 text-brand-text border-brand-text/15 hover:border-puzzle-blue/50"
                        } ${variantOos ? "opacity-60" : ""}`}
                      >
                        {formatVariantLabel(variant.title)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <div className="inline-flex items-center justify-between bg-brand-bg/60 border border-brand-text/10 rounded-full px-4 py-2 sm:w-32">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || isOutOfStock}
                    aria-label="Decrease quantity"
                    className="w-7 h-7 rounded-full hover:bg-white flex items-center justify-center font-bold text-brand-text disabled:opacity-35 cursor-pointer"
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
                    className="w-7 h-7 rounded-full hover:bg-white flex items-center justify-center font-bold text-brand-text disabled:opacity-35 cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <ShopifyBuyButton
                  variantId={selectedVariantId}
                  quantity={quantity}
                  disabled={isOutOfStock}
                  label={isOutOfStock ? "Out of Stock" : "Buy Now"}
                  loadingLabel="Redirecting to Checkout..."
                  onError={(msg) => setCheckoutError(msg)}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-puzzle-blue hover:bg-blue-900 disabled:bg-brand-text/30 disabled:cursor-not-allowed text-white font-display text-xs font-black tracking-widest uppercase px-8 py-4 rounded-full transition-all duration-300 shadow-md hover:shadow-xl cursor-pointer"
                />
              </div>

              {checkoutError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-puzzle-red bg-puzzle-red/5 border border-puzzle-red/20 rounded-xl px-4 py-2.5"
                >
                  {checkoutError}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-1 text-[11px] text-brand-text/75">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-puzzle-green shrink-0" />
                  <span>Secure Shopify Checkout</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-puzzle-blue shrink-0" />
                  <span>Fast Pan-India Delivery</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Technical specifications and bullet layout */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <h3 className="text-2xl md:text-3xl font-display font-black text-brand-text tracking-tight mb-8">
              Technical Specifications
            </h3>

            {/* Specs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
              {Object.entries(puzzle.specs).map(([key, val]) => (
                <div
                  key={key}
                  className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-brand-text/5 shadow-sm hover:shadow-md transition-shadow duration-300"
                >
                  <div className="p-2.5 bg-brand-bg rounded-xl">
                    {specIcons[key] || (
                      <HelpCircle className="w-5 h-5 text-puzzle-blue" />
                    )}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-brand-text/70 font-display font-bold tracking-wider uppercase">
                      {key}
                    </span>
                    <span className="text-sm font-semibold text-brand-text mt-0.5">
                      {val}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Bullet features */}
            <div className="flex flex-col gap-4">
              {featureItems.map((item, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-puzzle-blue flex items-center justify-center mt-1">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-brand-text">
                      {item.title}
                    </h4>
                    <p className="text-xs text-brand-text/85 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Balanced Engineering & Zone Letters Showcase */}
        <div className="mt-20 max-w-5xl mx-auto bg-white rounded-3xl border border-brand-text/10 shadow-sm p-8 md:p-12 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-6 space-y-4 text-left">
            <span className="text-[10px] font-display font-black tracking-[0.35em] text-puzzle-blue uppercase">
              Mindovo Engineering
            </span>
            <h3 className="text-2xl md:text-3xl font-display font-black text-brand-text tracking-tight leading-tight">
              Precision-Cut Blueboard & Zone-Letter Sorting.
            </h3>
            <p className="text-sm text-brand-text/80 leading-relaxed">
              Every Mindovo puzzle uses thick recycled blueboard with a
              velvet-matte anti-glare finish so pieces snap cleanly with zero
              eye strain under indoor lighting. Flip the preview card to inspect
              our printed A–F zone stamps on the back for stress-free sorting.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="text-[11px] font-display font-bold text-brand-text bg-brand-bg px-3.5 py-1.5 rounded-full border border-brand-text/10">
                300 Interlocking Pieces
              </span>
              <span className="text-[11px] font-display font-bold text-brand-text bg-brand-bg px-3.5 py-1.5 rounded-full border border-brand-text/10">
                A–F Zone Stamps
              </span>
            </div>
          </div>

          <div className="md:col-span-6 flex justify-center">
            <div className="w-72 h-80" style={{ perspective: "1000px" }}>
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
                style={{ transformStyle: "preserve-3d" }}
                className="w-full h-full relative cursor-pointer"
                onClick={() => setIsFlipped((f) => !f)}
              >
                {/* FRONT SIDE */}
                <div
                  className="absolute inset-0 w-full h-full rounded-3xl bg-brand-bg/50 p-6 border border-brand-text/10 shadow-lg flex flex-col justify-between overflow-hidden"
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "translateZ(1px)",
                  }}
                >
                  <div className="flex flex-col">
                    <span className="text-[9px] font-display font-black tracking-widest text-puzzle-blue uppercase">
                      Mindovo Engineering
                    </span>
                    <span className="text-xl font-display font-black text-brand-text mt-1">
                      PRECISION FIT
                    </span>
                  </div>

                  <div className="relative w-full h-36 my-2 bg-white border border-brand-text/5 rounded-2xl overflow-hidden flex items-center justify-center gap-3 px-4">
                    <motion.div
                      initial={{ x: -30, rotate: -12, opacity: 0 }}
                      whileInView={{ x: 0, rotate: 0, opacity: 1 }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      viewport={{ once: true }}
                      className="w-20 h-20 bg-puzzle-blue rounded-2xl shadow-md flex items-center justify-center text-white text-[10px] font-bold font-display tracking-wider"
                    >
                      PLAY
                    </motion.div>

                    <motion.div
                      initial={{ x: 30, rotate: 12, opacity: 0 }}
                      whileInView={{ x: 0, rotate: 0, opacity: 1 }}
                      transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
                      viewport={{ once: true }}
                      className="w-20 h-20 bg-puzzle-orange rounded-2xl shadow-md flex items-center justify-center text-white text-[10px] font-bold font-display tracking-wider"
                    >
                      BOND
                    </motion.div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-brand-text bg-white px-3 py-1 rounded-lg border border-brand-text/10">
                      300 Pcs
                    </span>
                    <span className="text-[9px] font-display font-black text-brand-text/65 tracking-widest uppercase flex items-center gap-1">
                      <RotateCw className="w-3.5 h-3.5 animate-spin-slow" />
                      <span>Flip Card</span>
                    </span>
                  </div>
                </div>

                {/* BACK SIDE */}
                <div
                  className="absolute inset-0 w-full h-full rounded-3xl bg-[#EAE5DA] border border-dashed border-brand-text/25 shadow-lg p-6 flex flex-col justify-between items-center"
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg) translateZ(1px)",
                  }}
                >
                  <div className="flex flex-col items-center">
                    <span className="text-[9px] font-display font-black tracking-widest text-puzzle-blue uppercase bg-white/70 px-2.5 py-1 rounded">
                      Sorting Helper Backing
                    </span>
                    <span className="text-lg font-display font-black text-brand-text mt-2">
                      ZONE LETTERS
                    </span>
                  </div>

                  <div className="flex gap-3 my-auto">
                    <div className="w-14 h-14 rounded-full border-4 border-double border-puzzle-blue/50 flex items-center justify-center bg-white/60 shadow-inner">
                      <span className="text-sm font-display font-black text-puzzle-blue/85 font-mono">
                        A - 42
                      </span>
                    </div>
                    <div className="w-14 h-14 rounded-full border-4 border-double border-puzzle-orange/50 flex items-center justify-center bg-white/60 shadow-inner">
                      <span className="text-sm font-display font-black text-puzzle-orange/85 font-mono">
                        B - 19
                      </span>
                    </div>
                  </div>

                  <p className="text-[10px] text-brand-text/85 text-center leading-relaxed">
                    Every piece carries a zone letter (A–F) on the back for
                    effortless sorting.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

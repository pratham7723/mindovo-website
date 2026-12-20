"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Search, SlidersHorizontal, Tag, X } from "lucide-react";
import type {
  CategorySummaryDTO,
  ProductCardDTO,
} from "@/lib/data/fetchProducts";

type PriceFilter = "all" | "under-500" | "500-1000" | "1000-plus";
type SortOption = "featured" | "price-asc" | "price-desc";

interface FilteredProductGridProps {
  products: ProductCardDTO[];
  categories?: CategorySummaryDTO[];
  activeCategory: string;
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

function isValidPriceFilter(value: string | null): value is PriceFilter {
  return (
    value === "all" ||
    value === "under-500" ||
    value === "500-1000" ||
    value === "1000-plus"
  );
}

function isValidSortOption(value: string | null): value is SortOption {
  return (
    value === "featured" || value === "price-asc" || value === "price-desc"
  );
}

export default function FilteredProductGrid({
  products,
  categories = [],
  activeCategory,
}: FilteredProductGridProps) {
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [priceFilter, setPriceFilter] = useState<PriceFilter>(() => {
    const price = searchParams.get("price");
    return isValidPriceFilter(price) ? price : "all";
  });
  const [sortBy, setSortBy] = useState<SortOption>(() => {
    const sort = searchParams.get("sort");
    return isValidSortOption(sort) ? sort : "featured";
  });

  // Push filter changes to URL via replaceState
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (query.trim()) {
      params.set("q", query.trim());
    } else {
      params.delete("q");
    }

    if (priceFilter !== "all") {
      params.set("price", priceFilter);
    } else {
      params.delete("price");
    }

    if (sortBy !== "featured") {
      params.set("sort", sortBy);
    } else {
      params.delete("sort");
    }

    const qs = params.toString();
    const nextUrl = qs
      ? `${window.location.pathname}?${qs}`
      : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [query, priceFilter, sortBy]);

  const filteredProducts = useMemo(() => {
    const normalizedQ = query.trim().toLowerCase();

    const matched = products.filter((product) => {
      if (normalizedQ) {
        const haystack =
          `${product.title} ${product.shortDescription} ${product.category} ${product.categories.join(" ")}`.toLowerCase();
        if (!haystack.includes(normalizedQ)) {
          return false;
        }
      }

      if (priceFilter === "under-500" && product.price >= 500) {
        return false;
      }
      if (
        priceFilter === "500-1000" &&
        (product.price < 500 || product.price > 1000)
      ) {
        return false;
      }
      if (priceFilter === "1000-plus" && product.price <= 1000) {
        return false;
      }

      return true;
    });

    if (sortBy === "price-asc") {
      return [...matched].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...matched].sort((a, b) => b.price - a.price);
    }
    return matched;
  }, [products, query, priceFilter, sortBy]);

  const hasActiveFilters =
    query.trim().length > 0 || priceFilter !== "all" || sortBy !== "featured";

  const clearFilters = () => {
    setQuery("");
    setPriceFilter("all");
    setSortBy("featured");
  };

  return (
    <div className="space-y-8">
      {/* Category navigation pills */}
      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/all"
            className={`px-4 py-2 rounded-full text-xs font-display font-bold tracking-wider uppercase transition-all ${
              activeCategory === "all"
                ? "bg-brand-text text-brand-bg shadow-sm"
                : "bg-white text-brand-text/75 border border-brand-text/10 hover:border-brand-text/30"
            }`}
          >
            All
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/${cat.slug}`}
              className={`px-4 py-2 rounded-full text-xs font-display font-bold tracking-wider uppercase transition-all ${
                activeCategory === cat.slug
                  ? "bg-brand-text text-brand-bg shadow-sm"
                  : "bg-white text-brand-text/75 border border-brand-text/10 hover:border-brand-text/30"
              }`}
            >
              {cat.label}
              <span className="ml-1.5 opacity-60">({cat.count})</span>
            </Link>
          ))}
        </div>
      )}

      {/* Search, price range, and sort controls */}
      <div className="bg-white rounded-2xl border border-brand-text/10 p-4 md:p-5 shadow-sm flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-brand-text/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search games, puzzles, gifts..."
            aria-label="Search products"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-brand-bg/60 border border-brand-text/10 text-sm text-brand-text placeholder:text-brand-text/45 focus:outline-none focus:border-puzzle-blue"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Tag className="w-3.5 h-3.5 text-brand-text/50" />
            <select
              value={priceFilter}
              onChange={(e) =>
                setPriceFilter(e.target.value as PriceFilter)
              }
              aria-label="Filter by price"
              className="px-3.5 py-2.5 rounded-xl bg-brand-bg/60 border border-brand-text/10 text-xs font-display font-bold uppercase tracking-wider text-brand-text focus:outline-none focus:border-puzzle-blue cursor-pointer"
            >
              <option value="all">All Prices</option>
              <option value="under-500">Under ₹500</option>
              <option value="500-1000">₹500 – ₹1,000</option>
              <option value="1000-plus">Above ₹1,000</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-brand-text/50" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="px-3.5 py-2.5 rounded-xl bg-brand-bg/60 border border-brand-text/10 text-xs font-display font-bold uppercase tracking-wider text-brand-text focus:outline-none focus:border-puzzle-blue cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl text-xs font-display font-bold uppercase tracking-wider text-puzzle-red hover:bg-puzzle-red/5 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      <div className="text-xs font-display font-bold uppercase tracking-widest text-brand-text/55">
        Showing {filteredProducts.length}{" "}
        {filteredProducts.length === 1 ? "product" : "products"}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-brand-text/10 p-12 text-center">
          <p className="text-lg font-display font-bold text-brand-text">
            No products matched your filters.
          </p>
          <p className="text-sm text-brand-text/70 mt-2">
            Try clearing your search or switching price ranges.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 inline-flex items-center gap-2 bg-brand-text text-brand-bg font-display text-xs font-black tracking-widest uppercase px-6 py-3 rounded-full cursor-pointer"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => {
            const targetHref = `/${product.category || activeCategory}/${product.slug}`;
            const isOutOfStock = product.stockStatus === "out_of_stock";
            const hasDiscount =
              product.compareAtPrice !== null &&
              product.compareAtPrice > product.price;

            return (
              <Link
                key={product.slug}
                href={targetHref}
                className="group bg-white rounded-3xl border border-brand-text/10 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
              >
                <div>
                  <div className="relative aspect-[4/3] bg-brand-bg/60 overflow-hidden">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-display font-bold uppercase tracking-widest text-brand-text/40">
                        Mindovo
                      </div>
                    )}

                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="text-[10px] font-display font-black tracking-widest uppercase bg-white/90 backdrop-blur px-3 py-1 rounded-full text-brand-text">
                        {product.category.replace(/-/g, " ")}
                      </span>
                      {isOutOfStock && (
                        <span className="text-[10px] font-display font-black tracking-widest uppercase bg-neutral-900/85 text-white px-3 py-1 rounded-full">
                          Out of Stock
                        </span>
                      )}
                    </div>

                    <div className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center text-brand-text/75 group-hover:text-brand-text transition-colors">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="p-6">
                    <h2 className="text-xl font-display font-black text-brand-text tracking-tight group-hover:text-puzzle-blue transition-colors">
                      {product.title}
                    </h2>
                    {product.shortDescription && (
                      <p className="text-xs text-brand-text/75 mt-2 line-clamp-2 leading-relaxed">
                        {product.shortDescription}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex items-center justify-between border-t border-brand-text/5">
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-display font-black text-brand-text">
                      {formatInrClient(product.price)}
                    </span>
                    {hasDiscount && product.compareAtPrice !== null && (
                      <span className="text-xs text-brand-text/45 line-through">
                        {formatInrClient(product.compareAtPrice)}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-display font-black tracking-widest uppercase text-puzzle-blue group-hover:underline">
                    View Details &rarr;
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

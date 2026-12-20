"use client";

import { useState, type ReactNode } from "react";
import { Loader2, ShoppingBag } from "lucide-react";

interface ShopifyBuyButtonProps {
  variantId?: string;
  quantity?: number;
  disabled?: boolean;
  label?: string;
  loadingLabel?: string;
  className?: string;
  showIcon?: boolean;
  children?: ReactNode;
  onError?: (message: string) => void;
}

export default function ShopifyBuyButton({
  variantId,
  quantity = 1,
  disabled = false,
  label = "Buy Now",
  loadingLabel = "Redirecting...",
  className = "",
  showIcon = true,
  children,
  onError,
}: ShopifyBuyButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (disabled || isLoading || !variantId) return;

    setIsLoading(true);
    try {
      const res = await fetch("/api/shopify/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId, quantity }),
      });

      const data = (await res.json()) as {
        checkoutUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.checkoutUrl) {
        throw new Error(data.error || "Unable to start Shopify checkout");
      }

      window.location.href = data.checkoutUrl;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Checkout failed. Please try again.";
      onError?.(message);
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || isLoading || !variantId}
      className={className}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>{loadingLabel}</span>
        </>
      ) : children ? (
        children
      ) : (
        <>
          {showIcon && <ShoppingBag className="w-4 h-4 shrink-0" />}
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

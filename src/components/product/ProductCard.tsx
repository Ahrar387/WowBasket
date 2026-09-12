"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ExternalLink,
  Star,
  Heart,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useWishlist } from "@/context/WishlistContext";
import { cn } from "@/lib/utils";
import type { ProductCard as PC } from "@/types";

type SliderProduct = PC & {
  product_images?: string[];
  slider_enabled?: boolean;
  slider_interval?: number;
};

export default function ProductCard({
  product,
  priority = false,
}: {
  product: PC;
  priority?: boolean;
}) {
  const sliderProduct = product as SliderProduct;

  const rating = product.rating ?? 0;

  const { isWishlisted, toggleWishlist } =
    useWishlist();

  const liked = isWishlisted(product.id);

  const [tracking, setTracking] = useState(false);

  // --------------------------------
  // PRODUCT IMAGES
  // --------------------------------

  const productImages = useMemo(() => {
    const images =
      sliderProduct.product_images?.filter(
        (img): img is string =>
          typeof img === "string" &&
          img.trim() !== ""
      ) ?? [];

    if (images.length > 0) {
      return images;
    }

    return product.image ? [product.image] : [];
  }, [
    sliderProduct.product_images,
    product.image,
  ]);

  const sliderEnabled =
    sliderProduct.slider_enabled === true &&
    productImages.length > 1;

  const sliderInterval =
    sliderProduct.slider_interval === 3 ||
    sliderProduct.slider_interval === 5
      ? sliderProduct.slider_interval * 1000
      : 5000;

  // --------------------------------
  // INFINITE CAROUSEL
  // --------------------------------

  const carouselImages = useMemo(() => {
    if (!sliderEnabled) {
      return productImages;
    }

    return [
      productImages[productImages.length - 1],
      ...productImages,
      productImages[0],
    ];
  }, [productImages, sliderEnabled]);

  const [currentIndex, setCurrentIndex] =
    useState(sliderEnabled ? 1 : 0);

  const [transitionEnabled, setTransitionEnabled] =
    useState(true);

  const [isPaused, setIsPaused] = useState(false);

  // --------------------------------
  // TOUCH / SWIPE
  // --------------------------------

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // --------------------------------
  // RESET WHEN PRODUCT DATA CHANGES
  // --------------------------------

  useEffect(() => {
    setTransitionEnabled(false);
    setCurrentIndex(sliderEnabled ? 1 : 0);

    const timer = setTimeout(() => {
      setTransitionEnabled(true);
    }, 50);

    return () => clearTimeout(timer);
  }, [
    sliderEnabled,
    productImages.length,
  ]);

  // --------------------------------
  // AUTO SLIDER
  // --------------------------------

  useEffect(() => {
    if (!sliderEnabled || isPaused) {
      return;
    }

    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => prev + 1);
    }, sliderInterval);

    return () => {
      window.clearInterval(timer);
    };
  }, [
    sliderEnabled,
    sliderInterval,
    isPaused,
  ]);

  // --------------------------------
  // SEAMLESS LOOP RESET
  // --------------------------------

  useEffect(() => {
    if (!sliderEnabled) {
      return;
    }

    // Cloned first image reached
    if (
      currentIndex ===
      carouselImages.length - 1
    ) {
      const timer = window.setTimeout(() => {
        setTransitionEnabled(false);
        setCurrentIndex(1);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setTransitionEnabled(true);
          });
        });
      }, 700);

      return () => clearTimeout(timer);
    }

    // Cloned last image reached
    if (currentIndex === 0) {
      const timer = window.setTimeout(() => {
        setTransitionEnabled(false);
        setCurrentIndex(
          carouselImages.length - 2
        );

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setTransitionEnabled(true);
          });
        });
      }, 700);

      return () => clearTimeout(timer);
    }
  }, [
    currentIndex,
    carouselImages.length,
    sliderEnabled,
  ]);

  // --------------------------------
  // NEXT IMAGE
  // --------------------------------

  function goToNextImage(
    e?: React.MouseEvent<HTMLButtonElement>
  ) {
    e?.preventDefault();
    e?.stopPropagation();

    if (!sliderEnabled) return;

    setIsPaused(true);
    setCurrentIndex((prev) => prev + 1);

    window.setTimeout(() => {
      setIsPaused(false);
    }, 1000);
  }

  // --------------------------------
  // PREVIOUS IMAGE
  // --------------------------------

  function goToPreviousImage(
    e?: React.MouseEvent<HTMLButtonElement>
  ) {
    e?.preventDefault();
    e?.stopPropagation();

    if (!sliderEnabled) return;

    setIsPaused(true);
    setCurrentIndex((prev) => prev - 1);

    window.setTimeout(() => {
      setIsPaused(false);
    }, 1000);
  }

  // --------------------------------
  // DOT INDEX
  // --------------------------------

  const activeDotIndex = sliderEnabled
    ? (currentIndex - 1 + productImages.length) %
      productImages.length
    : 0;

  // --------------------------------
  // DOT CLICK
  // --------------------------------

  function goToImage(
    index: number,
    e: React.MouseEvent<HTMLButtonElement>
  ) {
    e.preventDefault();
    e.stopPropagation();

    if (!sliderEnabled) return;

    setIsPaused(true);
    setTransitionEnabled(true);
    setCurrentIndex(index + 1);

    window.setTimeout(() => {
      setIsPaused(false);
    }, 1500);
  }

  // --------------------------------
  // TOUCH START
  // --------------------------------

  function handleTouchStart(
    e: React.TouchEvent
  ) {
    if (!sliderEnabled) return;

    touchStartX.current =
      e.touches[0]?.clientX ?? null;

    touchStartY.current =
      e.touches[0]?.clientY ?? null;

    setIsPaused(true);
  }

  // --------------------------------
  // TOUCH END
  // --------------------------------

  function handleTouchEnd(
    e: React.TouchEvent
  ) {
    if (!sliderEnabled) return;

    const startX = touchStartX.current;
    const startY = touchStartY.current;

    const endX =
      e.changedTouches[0]?.clientX ?? null;

    const endY =
      e.changedTouches[0]?.clientY ?? null;

    touchStartX.current = null;
    touchStartY.current = null;

    if (
      startX === null ||
      startY === null ||
      endX === null ||
      endY === null
    ) {
      setIsPaused(false);
      return;
    }

    const diffX = endX - startX;
    const diffY = endY - startY;

    // Vertical swipe ko ignore karo
    if (Math.abs(diffY) > Math.abs(diffX)) {
      setIsPaused(false);
      return;
    }

    // Minimum swipe distance
    if (Math.abs(diffX) < 40) {
      setIsPaused(false);
      return;
    }

    // Swipe left → next
    if (diffX < 0) {
      setCurrentIndex((prev) => prev + 1);
    }

    // Swipe right → previous
    else {
      setCurrentIndex((prev) => prev - 1);
    }

    window.setTimeout(() => {
      setIsPaused(false);
    }, 1000);
  }

  // --------------------------------
  // MOUSE ENTER / LEAVE
  // --------------------------------

  function handleMouseEnter() {
    if (sliderEnabled) {
      setIsPaused(true);
    }
  }

  function handleMouseLeave() {
    if (sliderEnabled) {
      setIsPaused(false);
    }
  }

  // --------------------------------
  // AFFILIATE CLICK
  // --------------------------------

  async function handleAffiliateClick() {
    if (tracking) return;

    const affiliateUrl =
      product.affiliate_url?.trim();

    if (!affiliateUrl) {
      alert(
        "Affiliate link is not available for this product."
      );
      return;
    }

    let validUrl: URL;

    try {
      validUrl = new URL(affiliateUrl);

      if (
        !["http:", "https:"].includes(
          validUrl.protocol
        )
      ) {
        throw new Error(
          "Invalid URL protocol"
        );
      }
    } catch {
      alert(
        "This affiliate link is invalid."
      );
      return;
    }

    setTracking(true);

    try {
      await fetch("/api/track-click", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_id: product.id,
          product_name: product.name,
          affiliate_store:
            product.affiliate_store,
        }),
      });
    } catch (err) {
      console.error(
        "Click tracking failed:",
        err
      );
    }

    window.open(
      validUrl.toString(),
      "_blank",
      "noopener,noreferrer"
    );

    setTracking(false);
  }

  const storeColor =
    product.affiliate_store === "Amazon"
      ? "bg-amber-50 text-amber-800 border border-amber-200"
      : "bg-blue-50 text-blue-800 border border-blue-200";

  return (
    <article className="card group flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">

      {/* =================================
          PRODUCT IMAGE AREA
      ================================= */}

      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-gray-50 touch-pan-y"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Wishlist */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();

            toggleWishlist(product.id);
          }}
          aria-label="Wishlist"
          className="absolute right-3 top-3 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-lg transition-all hover:scale-110"
        >
          <Heart
            className={cn(
              "h-5 w-5 transition-all",
              liked
                ? "fill-red-500 text-red-500"
                : "text-gray-500"
            )}
          />
        </button>

        {/* =================================
            SLIDING IMAGE TRACK
        ================================= */}

        {productImages.length > 0 && (
          <div
            className={cn(
              "flex h-full w-full",
              transitionEnabled &&
                "transition-transform duration-700 ease-in-out"
            )}
            style={{
              transform: `translateX(-${
                currentIndex * 100
              }%)`,
            }}
          >
            {carouselImages.map(
              (imageUrl, index) => (
                <div
                  key={`${imageUrl}-${index}`}
                  className="relative h-full min-w-full shrink-0"
                >
                  <Image
                    src={imageUrl}
                    alt={`${product.name} - Image ${
                      index + 1
                    }`}
                    fill
                    priority={
                      priority && index === 1
                    }
                    sizes="(max-width:640px) 50vw,(max-width:1024px) 33vw,25vw"
                    className="select-none object-contain p-5"
                    draggable={false}
                  />
                </div>
              )
            )}
          </div>
        )}

        {/* =================================
            PREVIOUS
        ================================= */}

        {sliderEnabled && (
          <button
            type="button"
            onClick={goToPreviousImage}
            aria-label="Previous image"
            className="absolute left-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-md transition hover:scale-105 hover:bg-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}

        {/* =================================
            NEXT
        ================================= */}

        {sliderEnabled && (
          <button
            type="button"
            onClick={goToNextImage}
            aria-label="Next image"
            className="absolute right-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-md transition hover:scale-105 hover:bg-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}

        {/* =================================
            DOTS
        ================================= */}

        {sliderEnabled && (
          <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1.5 backdrop-blur-sm">
            {productImages.map(
              (_, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Go to image ${
                    index + 1
                  }`}
                  onClick={(e) =>
                    goToImage(index, e)
                  }
                  className={cn(
                    "rounded-full transition-all duration-300",
                    activeDotIndex === index
                      ? "h-1.5 w-4 bg-white"
                      : "h-1.5 w-1.5 bg-white/60 hover:bg-white/80"
                  )}
                />
              )
            )}
          </div>
        )}

        {/* =================================
            IMAGE COUNTER
        ================================= */}

        {sliderEnabled && (
          <span className="absolute bottom-3 right-3 z-20 rounded-full bg-black/50 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
            {activeDotIndex + 1}/
            {productImages.length}
          </span>
        )}

        {/* =================================
            BADGE
        ================================= */}

        {product.badge && (
          <span className="absolute left-3 top-3 z-10 rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white shadow">
            {product.badge}
          </span>
        )}
      </Link>

      {/* =================================
          PRODUCT DETAILS
      ================================= */}

      <div className="flex flex-1 flex-col gap-3 p-4">

        {/* Store */}
        <span
          className={cn(
            "badge self-start text-xs",
            storeColor
          )}
        >
          {product.affiliate_store}
        </span>

        {/* Brand + Product Name */}
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">
            {product.brand}
          </p>

          <Link
            href={`/products/${product.slug}`}
            className="line-clamp-2 text-sm font-semibold leading-snug text-gray-900 transition-colors hover:text-brand-600"
          >
            {product.name}
          </Link>
        </div>

        {/* Rating */}
        {product.rating && (
          <div className="flex items-center gap-1">
            {Array.from(
              { length: 5 },
              (_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "h-3 w-3",
                    i < Math.round(rating)
                      ? "fill-amber-400 text-amber-400"
                      : "fill-gray-200 text-gray-200"
                  )}
                />
              )
            )}

            <span className="ml-1 text-xs text-gray-500">
              {rating.toFixed(1)}

              {product.review_count
                ? ` (${product.review_count.toLocaleString(
                    "en-IN"
                  )})`
                : ""}
            </span>
          </div>
        )}

        {/* Affiliate Button */}
        <div className="mt-auto pt-3">
          <button
            onClick={handleAffiliateClick}
            disabled={tracking}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ExternalLink className="h-4 w-4" />

            {tracking
              ? "Opening..."
              : `View on ${product.affiliate_store}`}
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden rounded-2xl">
      <div className="skeleton aspect-square" />

      <div className="space-y-3 p-4">
        <div className="skeleton h-4 w-20 rounded-full" />

        <div className="space-y-2">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-3/4" />
        </div>

        <div className="skeleton h-3 w-24" />

        <div className="skeleton h-11 w-full rounded-xl" />
      </div>
    </div>
  );
}
"use client";

import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface ProductImageGalleryProps {
  images: string[];
  productName: string;
}

export default function ProductImageGallery({
  images,
  productName,
}: ProductImageGalleryProps) {
  const validImages = images.filter(
    (image) =>
      typeof image === "string" &&
      image.trim() !== ""
  );

  const galleryImages =
    validImages.length > 0
      ? validImages
      : [];

  const [currentIndex, setCurrentIndex] =
    useState(0);

  const [touchStartX, setTouchStartX] =
    useState<number | null>(null);

  const [touchStartY, setTouchStartY] =
    useState<number | null>(null);

  if (galleryImages.length === 0) {
    return (
      <div className="card flex aspect-square items-center justify-center p-6">
        <span className="text-sm text-gray-400">
          No product image available
        </span>
      </div>
    );
  }

  function goNext() {
    setCurrentIndex((prev) =>
      prev === galleryImages.length - 1
        ? 0
        : prev + 1
    );
  }

  function goPrevious() {
    setCurrentIndex((prev) =>
      prev === 0
        ? galleryImages.length - 1
        : prev - 1
    );
  }

  function handleTouchStart(
    e: React.TouchEvent
  ) {
    setTouchStartX(
      e.touches[0]?.clientX ?? null
    );

    setTouchStartY(
      e.touches[0]?.clientY ?? null
    );
  }

  function handleTouchEnd(
    e: React.TouchEvent
  ) {
    const startX = touchStartX;
    const startY = touchStartY;

    const endX =
      e.changedTouches[0]?.clientX ?? null;

    const endY =
      e.changedTouches[0]?.clientY ?? null;

    setTouchStartX(null);
    setTouchStartY(null);

    if (
      startX === null ||
      startY === null ||
      endX === null ||
      endY === null
    ) {
      return;
    }

    const diffX = endX - startX;
    const diffY = endY - startY;

    // Vertical swipe ko ignore karo
    if (Math.abs(diffY) > Math.abs(diffX)) {
      return;
    }

    // Minimum horizontal swipe
    if (Math.abs(diffX) < 40) {
      return;
    }

    // Swipe left
    if (diffX < 0) {
      goNext();
    } else {
      goPrevious();
    }
  }

  return (
    <div className="w-full">
      {/* Main Image */}
      <div
        className="card relative overflow-hidden p-4 sm:p-6"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative aspect-square w-full">
          <Image
            src={galleryImages[currentIndex]}
            alt={`${productName} - Image ${
              currentIndex + 1
            }`}
            fill
            priority={currentIndex === 0}
            sizes="(max-width:1024px) 90vw,45vw"
            className="object-contain"
            draggable={false}
          />

          {/* Previous */}
          {galleryImages.length > 1 && (
            <button
              type="button"
              onClick={goPrevious}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-md transition hover:scale-105 hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          {/* Next */}
          {galleryImages.length > 1 && (
            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-md transition hover:scale-105 hover:bg-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}

          {/* Counter */}
          {galleryImages.length > 1 && (
            <span className="absolute bottom-3 right-3 z-10 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
              {currentIndex + 1}/
              {galleryImages.length}
            </span>
          )}
        </div>
      </div>

      {/* Thumbnail Gallery */}
      {galleryImages.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
          {galleryImages.map(
            (imageUrl, index) => (
              <button
                key={`${imageUrl}-${index}`}
                type="button"
                onClick={() =>
                  setCurrentIndex(index)
                }
                aria-label={`View image ${
                  index + 1
                }`}
                className={cn(
                  "relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-white transition-all",
                  currentIndex === index
                    ? "border-blue-600 shadow-md"
                    : "border-gray-200 hover:border-gray-400"
                )}
              >
                <Image
                  src={imageUrl}
                  alt={`${productName} thumbnail ${
                    index + 1
                  }`}
                  fill
                  sizes="80px"
                  className="object-contain p-1"
                />
              </button>
            )
          )}
        </div>
      )}

      {/* Mobile Hint */}
      {galleryImages.length > 1 && (
        <p className="mt-2 text-center text-xs text-gray-400 sm:hidden">
          Swipe left or right to view images
        </p>
      )}
    </div>
  );
}
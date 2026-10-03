import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ExternalLink,
  Star,
  ChevronRight,
  Check,
  ArrowLeft,
} from "lucide-react";

import {
  getProductBySlug,
  getRelatedProducts,
  getAllSlugs,
  getMostClickedProducts,
  getMoreProducts,
} from "@/lib/products";

import { formatPrice, cn } from "@/lib/utils";

import ProductCard from "@/components/product/ProductCard";
import RecentlyViewed from "@/components/product/RecentlyViewed";
import ProductImageGallery from "@/components/product/ProductImageGallery";

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const slugs = await getAllSlugs();

  return slugs.map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  return {
    title: product.name,

    description: product.description,

    openGraph: {
      title: product.name,

      description: product.description,

      images: [product.image],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: Props) {
  const { slug } = await params;

  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(
    product.category,
    product.id,
    6
  );

  const mostClicked =
    await getMostClickedProducts(6);

  const moreProducts =
    await getMoreProducts(product.id, 12);

  const rating = product.rating ?? 0;

  /*
    Price Display Mode

    price:
    Show actual product price

    more_info:
    Show "For more information"
  */
  const priceDisplayMode =
    (product as {
      price_display_mode?: "price" | "more_info";
    }).price_display_mode ?? "price";

  /*
    Product gallery images

    New products:
    product_images array

    Old products:
    fallback to product.image
  */
  const productImages =
    Array.isArray(product.product_images) &&
    product.product_images.length > 0
      ? product.product_images.filter(
          (image): image is string =>
            typeof image === "string" &&
            image.trim() !== ""
        )
      : product.image
      ? [product.image]
      : [];

  const storeColor =
    product.affiliate_store === "Amazon"
      ? "bg-amber-500 hover:bg-amber-600"
      : "bg-blue-600 hover:bg-blue-700";

  const jsonLd = {
    "@context": "https://schema.org",

    "@type": "Product",

    name: product.name,

    description: product.description,

    image:
      productImages.length > 0
        ? productImages
        : [product.image],

    brand: {
      "@type": "Brand",

      name: product.brand,
    },

    offers: {
      "@type": "Offer",

      price: product.price,

      priceCurrency: "INR",

      availability: product.in_stock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",

      url: product.affiliate_url,
    },
  };

  return (
    <div className="container-site py-8">
      {/* JSON-LD */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />

      {/* Breadcrumb */}

      <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-gray-400">
        <Link
          href="/"
          className="hover:text-brand-500"
        >
          Home
        </Link>

        <ChevronRight className="h-4 w-4" />

        <Link
          href="/products"
          className="hover:text-brand-500"
        >
          Products
        </Link>

        <ChevronRight className="h-4 w-4" />

        <Link
          href={`/categories/${product.category}`}
          className="capitalize hover:text-brand-500"
        >
          {product.category}
        </Link>

        <ChevronRight className="h-4 w-4" />

        <span className="line-clamp-1 text-gray-600">
          {product.name}
        </span>
      </nav>

      {/* Main Layout */}

      <div className="mb-12 grid gap-8 lg:grid-cols-2">
        {/* Product Gallery */}

        <ProductImageGallery
          images={productImages}
          productName={product.name}
        />

        {/* Product Info */}

        <div className="space-y-5">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span
                className={cn(
                  "badge text-xs",
                  product.affiliate_store ===
                    "Amazon"
                    ? "border border-amber-200 bg-amber-50 text-amber-800"
                    : "border border-blue-200 bg-blue-50 text-blue-800"
                )}
              >
                {product.affiliate_store}
              </span>

              <span className="text-sm capitalize text-gray-400">
                {product.category}
              </span>
            </div>

            <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-gray-400">
              {product.brand}
            </p>

            <h1 className="text-2xl font-bold leading-tight text-gray-900 sm:text-3xl">
              {product.name}
            </h1>
          </div>

          {/* Rating */}

          {product.rating && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {Array.from(
                  { length: 5 },
                  (_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-5 w-5",
                        i < Math.round(rating)
                          ? "fill-amber-400 text-amber-400"
                          : "fill-gray-200 text-gray-200"
                      )}
                    />
                  )
                )}
              </div>

              <span className="font-semibold text-gray-700">
                {rating.toFixed(1)}
              </span>

              {product.review_count && (
                <span className="text-sm text-gray-400">
                  (
                  {product.review_count.toLocaleString(
                    "en-IN"
                  )}{" "}
                  reviews)
                </span>
              )}
            </div>
          )}

          {/* Price / More Information */}

          <div className="card p-5">
            {priceDisplayMode === "more_info" ? (
              <a
                href={product.affiliate_url}
                target="_blank"
                rel="noopener noreferrer sponsored"
className="block rounded-xl border-2 border-red-600 bg-red-600 px-5 py-4 text-2xl font-extrabold text-white transition-all hover:border-red-700 hover:bg-red-700 sm:text-3xl"              >
                For more information
              </a>
            ) : (
              <span className="text-4xl font-extrabold text-gray-900">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {/* Features */}

          {product.features &&
            product.features.length > 0 && (
              <div>
                <h3 className="mb-3 font-semibold text-gray-800">
                  Key Features
                </h3>

                <ul className="space-y-2">
                  {product.features.map(
                    (feature, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2.5 text-sm text-gray-700"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />

                        {feature}
                      </li>
                    )
                  )}
                </ul>
              </div>
            )}

          {/* Shop Now */}

          <div className="space-y-3 pt-2">
            <a
              href={product.affiliate_url}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className={cn(
                "flex w-full items-center justify-center gap-3 rounded-xl px-6 py-4 text-lg font-bold text-white shadow-lg transition-all active:scale-95",
                storeColor
              )}
            >
              <ExternalLink className="h-5 w-5" />

              Shop Now
            </a>

            <p className="text-center text-xs text-gray-400">
              You will be redirected to{" "}
              {product.affiliate_store}. *Affiliate Link
            </p>
          </div>
        </div>
      </div>

      {/* Description */}

      <div className="card mb-12 p-6">
        <h2 className="mb-4 text-xl font-bold text-gray-900">
          Product Description
        </h2>

        <p className="text-base leading-relaxed text-gray-600">
          {product.description}
        </p>

        {product.tags &&
          product.tags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="badge bg-gray-100 px-3 py-1 text-sm text-gray-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
      </div>

      {/* Recently Viewed */}

      <RecentlyViewed
        currentProductId={product.id}
      />

      {/* Most Clicked */}

      {mostClicked.length > 0 && (
        <div className="mb-12">
          <h2 className="section-title mb-6">
            🔥 Most Clicked This Month
          </h2>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {mostClicked.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
              />
            ))}
          </div>
        </div>
      )}

      {/* Related Products */}

      {related.length > 0 && (
        <div>
          <h2 className="section-title mb-6">
            Related Products
          </h2>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
              />
            ))}
          </div>
        </div>
      )}

      {/* More Products */}

      {moreProducts.length > 0 && (
        <div className="mt-14">
          <h2 className="section-title mb-6">
            🛍 More Products
          </h2>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {moreProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
              />
            ))}
          </div>
        </div>
      )}

      {/* Back Button */}

      <div className="mt-8">
        <Link
          href="/products"
          className="btn-ghost inline-flex"
        >
          <ArrowLeft className="h-4 w-4" />

          Back to Products
        </Link>
      </div>
    </div>
  );
}
"use client";

import { useState, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type PriceDisplayMode = "price" | "more_info";

export default function AddProductPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    category: "",
    brand: "",
    description: "",
    image: "",
    price: "",
    original_price: "",
    discount_percent: "",

    price_display_mode: "price" as PriceDisplayMode,

    affiliate_url: "",
    affiliate_store: "Amazon",

    featured: false,
    in_stock: true,
    trending: false,
  });

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value, type } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : value,
    }));
  }

  async function handleImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (!file) return;

    setUploading(true);

    const fileName = `${Date.now()}-${file.name}`;

    const { error } = await supabase.storage
      .from("products")
      .upload(fileName, file);

    if (error) {
      alert(error.message);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage
      .from("products")
      .getPublicUrl(fileName);

    setForm((prev) => ({
      ...prev,
      image: data.publicUrl,
    }));

    setUploading(false);

    alert("Image Uploaded Successfully ✅");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Please enter product name.");
      return;
    }

    if (!form.image) {
      alert("Please upload product image.");
      return;
    }

    if (
      form.price_display_mode === "price" &&
      !form.price.trim()
    ) {
      alert("Please enter product price.");
      return;
    }

    if (!form.affiliate_url.trim()) {
      alert("Please enter affiliate link.");
      return;
    }

    setLoading(true);

    const slug =
      form.name
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");

    const { error } = await supabase.from("products").insert([
      {
        name: form.name,
        slug,

        category: form.category,
        brand: form.brand,

        description: form.description,

        image: form.image,

        price: Number(form.price || 0),

        original_price: Number(
          form.original_price || 0
        ),

        discount_percent: Number(
          form.discount_percent || 0
        ),

        price_display_mode:
          form.price_display_mode,

        affiliate_url:
          form.affiliate_url.trim(),

        affiliate_store:
          form.affiliate_store,

        featured: form.featured,
        in_stock: form.in_stock,
        trending: form.trending,

        rating: 0,
        review_count: 0,

        badge: "",
        features: [],
        tags: [],
      },
    ]);

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Product Added Successfully ✅");

    router.push("/admin/products");
  }

  return (
    <div className="max-w-5xl">
      <h1 className="mb-8 text-3xl font-bold">
        Add New Product
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl bg-white p-6 shadow"
      >
        {/* Product Name */}
        <div>
          <label className="mb-2 block font-medium">
            Product Name
          </label>

          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            type="text"
            placeholder="Enter product name"
            className="w-full rounded-lg border p-3"
          />
        </div>

        {/* Category + Brand */}
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="mb-2 block font-medium">
              Category
            </label>

            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              type="text"
              placeholder="Enter category"
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Brand
            </label>

            <input
              name="brand"
              value={form.brand}
              onChange={handleChange}
              type="text"
              placeholder="Enter brand"
              className="w-full rounded-lg border p-3"
            />
          </div>
        </div>

        {/* Product Image */}
        <div>
          <label className="mb-2 block font-medium">
            Product Image
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="w-full rounded-lg border p-3"
          />

          {uploading && (
            <p className="mt-2 text-blue-600">
              Uploading image...
            </p>
          )}

          {form.image && (
            <img
              src={form.image}
              alt="Preview"
              className="mt-4 h-40 rounded-lg border object-cover"
            />
          )}
        </div>

        {/* Price Section */}
        <div className="rounded-xl border bg-gray-50 p-5">
          <h2 className="mb-4 text-lg font-semibold">
            Product Price Display
          </h2>

          <p className="mb-4 text-sm text-gray-500">
            Select what visitors should see on the website.
          </p>

          {/* Display Mode */}
          <div className="grid gap-4 md:grid-cols-2">
            <label
              className={`cursor-pointer rounded-xl border p-4 transition ${
                form.price_display_mode === "price"
                  ? "border-blue-600 bg-blue-50"
                  : "bg-white"
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="radio"
                  name="price_display_mode"
                  value="price"
                  checked={
                    form.price_display_mode === "price"
                  }
                  onChange={handleChange}
                  className="mt-1"
                />

                <div>
                  <p className="font-semibold">
                    Show Price
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Example: ₹499
                  </p>
                </div>
              </div>
            </label>

            <label
              className={`cursor-pointer rounded-xl border p-4 transition ${
                form.price_display_mode === "more_info"
                  ? "border-blue-600 bg-blue-50"
                  : "bg-white"
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="radio"
                  name="price_display_mode"
                  value="more_info"
                  checked={
                    form.price_display_mode ===
                    "more_info"
                  }
                  onChange={handleChange}
                  className="mt-1"
                />

                <div>
                  <p className="font-semibold">
                    For more information
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Price hide rahega.
                  </p>
                </div>
              </div>
            </label>
          </div>

          {/* Price Inputs */}
          <div className="mt-5 grid gap-6 md:grid-cols-3">
            <div>
              <label className="mb-2 block font-medium">
                Price
              </label>

              <input
                name="price"
                value={form.price}
                onChange={handleChange}
                type="number"
                min="0"
                placeholder="499"
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Original Price
              </label>

              <input
                name="original_price"
                value={form.original_price}
                onChange={handleChange}
                type="number"
                min="0"
                placeholder="699"
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Discount %
              </label>

              <input
                name="discount_percent"
                value={form.discount_percent}
                onChange={handleChange}
                type="number"
                min="0"
                placeholder="29"
                className="w-full rounded-lg border p-3"
              />
            </div>
          </div>
        </div>

        {/* Affiliate Section */}
        <div className="rounded-xl border bg-gray-50 p-5">
          <h2 className="mb-4 text-lg font-semibold">
            Affiliate Information
          </h2>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block font-medium">
                Affiliate Store
              </label>

              <select
                name="affiliate_store"
                value={form.affiliate_store}
                onChange={handleChange}
                className="w-full rounded-lg border p-3"
              >
                <option value="Amazon">
                  Amazon
                </option>

                <option value="Flipkart">
                  Flipkart
                </option>

                <option value="Myntra">
                  Myntra
                </option>

                <option value="Meesho">
                  Meesho
                </option>

                <option value="Other">
                  Other
                </option>
              </select>
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Affiliate Link
              </label>

              <input
                name="affiliate_url"
                value={form.affiliate_url}
                onChange={handleChange}
                type="url"
                placeholder="https://www.amazon.in/..."
                className="w-full rounded-lg border p-3"
              />
            </div>
          </div>

          {form.price_display_mode ===
            "more_info" && (
            <p className="mt-3 text-sm text-blue-600">
              ℹ️ Website par price ki jagah
              "For more information" show hoga aur
              affiliate link use hoga.
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="mb-2 block font-medium">
            Description
          </label>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={5}
            placeholder="Enter product description"
            className="w-full rounded-lg border p-3"
          />
        </div>

        {/* Status */}
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="featured"
              checked={form.featured}
              onChange={handleChange}
            />
            Featured
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="in_stock"
              checked={form.in_stock}
              onChange={handleChange}
            />
            In Stock
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="trending"
              checked={form.trending}
              onChange={handleChange}
            />
            Trending
          </label>
        </div>

        {/* Save */}
        <button
          type="submit"
          disabled={loading || uploading}
          className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Product"}
        </button>
      </form>
    </div>
  );
}
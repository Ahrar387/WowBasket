"use client";

import { CATEGORIES } from "@/lib/categories";
import { useRef, useState, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Plus, X, Star } from "lucide-react";

export default function AddProductPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    category: "",
    brand: "",
    description: "",
    image: "",
    product_images: [] as string[],
    slider_enabled: false,
    slider_interval: 5,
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
          : name === "slider_interval"
          ? Number(value)
          : value,
    }));
  }

  // Open file picker
  function handleAddImageClick() {
    fileInputRef.current?.click();
  }

  // Upload selected image
  async function handleImageUpload(
    e: ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    setUploading(true);

    try {
      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .substring(2, 9)}-${file.name}`;

      const { error } = await supabase.storage
        .from("products")
        .upload(fileName, file);

      if (error) {
        throw error;
      }

      const { data } = supabase.storage
        .from("products")
        .getPublicUrl(fileName);

      const imageUrl = data.publicUrl;

      setForm((prev) => {
        const updatedImages = [
          ...prev.product_images,
          imageUrl,
        ];

        return {
          ...prev,
          product_images: updatedImages,
          image: prev.image || imageUrl,
        };
      });
    } catch (error: any) {
      alert(error.message || "Image upload failed");
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  // Remove image
  function removeImage(index: number) {
    setForm((prev) => {
      const removedImage = prev.product_images[index];

      const updatedImages = prev.product_images.filter(
        (_, i) => i !== index
      );

      let mainImage = prev.image;

      // Agar main image remove hui hai
      if (removedImage === prev.image) {
        mainImage = updatedImages[0] || "";
      }

      return {
        ...prev,
        product_images: updatedImages,
        image: mainImage,
      };
    });
  }

  // Set selected image as main image
  function setAsMainImage(imageUrl: string) {
    setForm((prev) => ({
      ...prev,
      image: imageUrl,
    }));
  }

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Please enter product name.");
      return;
    }

    if (!form.image) {
      alert("Please add at least one product image.");
      return;
    }

    if (
      form.slider_enabled &&
      form.product_images.length < 2
    ) {
      alert(
        "Slider enable karne ke liye kam se kam 2 images required hain."
      );
      return;
    }

    setLoading(true);

    const slug = form.name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

    const { error } = await supabase
      .from("products")
      .insert([
        {
          name: form.name,
          slug,
          category: form.category,
          brand: form.brand,
          description: form.description,
          image: form.image,

          product_images: form.product_images,
          slider_enabled: form.slider_enabled,
          slider_interval: form.slider_interval,

          affiliate_url: form.affiliate_url,
          affiliate_store: form.affiliate_store,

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
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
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

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
            >
              <option value="">
                Select Category
              </option>

              {CATEGORIES.map((category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Brand
            </label>

            <input
              type="text"
              name="brand"
              value={form.brand}
              onChange={handleChange}
              placeholder="Enter brand"
              className="w-full rounded-lg border p-3"
            />
          </div>
        </div>

        {/* Product Images */}
        <div>
          <label className="mb-2 block font-medium">
            Product Images
          </label>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />

          {/* Image Grid */}
          {form.product_images.length > 0 && (
            <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {form.product_images.map(
                (imageUrl, index) => (
                  <div
                    key={`${imageUrl}-${index}`}
                    className="overflow-hidden rounded-xl border bg-gray-50"
                  >
                    {/* Image */}
                    <div className="relative">
                      <img
                        src={imageUrl}
                        alt={`Product ${index + 1}`}
                        className="h-40 w-full object-contain bg-white p-2"
                      />

                      {/* Remove */}
                      <button
                        type="button"
                        onClick={() =>
                          removeImage(index)
                        }
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-white shadow hover:bg-red-600"
                        title="Remove image"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="p-2">
                      {form.image === imageUrl ? (
                        <div className="flex items-center justify-center gap-1 text-xs font-semibold text-green-600">
                          <Star className="h-3.5 w-3.5 fill-green-500" />
                          Main Image
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setAsMainImage(imageUrl)
                          }
                          className="w-full rounded-md bg-gray-100 px-2 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200"
                        >
                          Set as Main
                        </button>
                      )}
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          {/* Add Image Button */}
          <button
            type="button"
            onClick={handleAddImageClick}
            disabled={uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-5 font-semibold text-gray-700 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-5 w-5" />

            {uploading
              ? "Uploading Image..."
              : "Add Image"}
          </button>

          <p className="mt-2 text-xs text-gray-500">
            Har image ko alag se add kar sakte ho. Pehli
            image automatically Main Image banegi.
          </p>
        </div>

        {/* Slider Settings */}
        <div className="rounded-xl border bg-gray-50 p-5">
          <h3 className="mb-4 text-lg font-semibold">
            Product Image Slider
          </h3>

          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              name="slider_enabled"
              checked={form.slider_enabled}
              onChange={handleChange}
              className="h-5 w-5"
            />

            <span className="font-medium">
              Enable Image Slider
            </span>
          </label>

          {form.slider_enabled && (
            <div className="mt-4 max-w-xs">
              <label className="mb-2 block text-sm font-medium">
                Slide Duration
              </label>

              <select
                name="slider_interval"
                value={form.slider_interval}
                onChange={handleChange}
                className="w-full rounded-lg border bg-white p-3"
              >
                <option value={3}>
                  Every 3 Seconds
                </option>

                <option value={5}>
                  Every 5 Seconds
                </option>
              </select>

              <p className="mt-2 text-xs text-gray-500">
                Product images automatically change at the
                selected interval.
              </p>
            </div>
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
            className="w-full rounded-lg border p-3"
          />
        </div>

        {/* Affiliate Link + Store */}
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="mb-2 block font-medium">
              Affiliate Link
            </label>

            <input
              type="url"
              name="affiliate_url"
              value={form.affiliate_url}
              onChange={handleChange}
              placeholder="https://amzn.to/xxxxx"
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Store
            </label>

            <select
              name="affiliate_store"
              value={form.affiliate_store}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
            >
              <option value="Amazon">Amazon</option>
              <option value="Flipkart">Flipkart</option>
              <option value="Myntra">Myntra</option>
              <option value="Ajio">Ajio</option>
              <option value="Meesho">Meesho</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {/* Options */}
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
          className="rounded-lg bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Product"}
        </button>
      </form>
    </div>
  );
}
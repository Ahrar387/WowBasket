"use client";

import { CATEGORIES } from "@/lib/categories";
import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Plus, X, Star } from "lucide-react";

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [product, setProduct] = useState({
    name: "",
    category: "",
    brand: "",
    description: "",
    image: "",
    product_images: [] as string[],
    slider_enabled: false,
    slider_interval: 5,
    affiliate_store: "Other",
    affiliate_url: "",
    featured: false,
    trending: false,
    in_stock: true,
  });

  useEffect(() => {
    fetchProduct();
  }, []);

  async function fetchProduct() {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", params.id)
      .single();

    if (error) {
      alert(error.message);
      return;
    }

    let images: string[] = [];

    if (Array.isArray(data.product_images)) {
      images = data.product_images.filter(
        (img: unknown): img is string =>
          typeof img === "string" && img.trim() !== ""
      );
    }

    // Old products ke liye existing image ko use karo
    if (images.length === 0 && data.image) {
      images = [data.image];
    }

    setProduct({
      name: data.name || "",
      category: data.category || "",
      brand: data.brand || "",
      description: data.description || "",
      image: data.image || images[0] || "",
      product_images: images,
      slider_enabled: data.slider_enabled === true,
      slider_interval:
        data.slider_interval === 3 ||
        data.slider_interval === 5
          ? data.slider_interval
          : 5,
      affiliate_store: data.affiliate_store || "Other",
      affiliate_url: data.affiliate_url || "",
      featured: data.featured || false,
      trending: data.trending || false,
      in_stock: data.in_stock ?? true,
    });

    setLoading(false);
  }

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value, type } = e.target;

    setProduct((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : name === "slider_interval"
          ? Number(value)
          : value,
    }));
  }

  function handleAddImageClick() {
    fileInputRef.current?.click();
  }

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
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

      setProduct((prev) => {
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

  function removeImage(index: number) {
    setProduct((prev) => {
      const removedImage = prev.product_images[index];

      const updatedImages = prev.product_images.filter(
        (_, i) => i !== index
      );

      let mainImage = prev.image;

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

  function setAsMainImage(imageUrl: string) {
    setProduct((prev) => ({
      ...prev,
      image: imageUrl,
    }));
  }

  async function handleUpdate() {
    if (!product.name.trim()) {
      alert("Please enter product name.");
      return;
    }

    if (!product.image) {
      alert("Please add at least one product image.");
      return;
    }

    if (
      product.slider_enabled &&
      product.product_images.length < 2
    ) {
      alert(
        "Slider enable karne ke liye kam se kam 2 images required hain."
      );
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from("products")
      .update({
        name: product.name,
        category: product.category,
        brand: product.brand,
        description: product.description,
        image: product.image,
        product_images: product.product_images,
        slider_enabled: product.slider_enabled,
        slider_interval: product.slider_interval,
        affiliate_store: product.affiliate_store,
        affiliate_url: product.affiliate_url,
        featured: product.featured,
        trending: product.trending,
        in_stock: product.in_stock,
      })
      .eq("id", String(params.id));

    setSaving(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Product Updated Successfully ✅");

    router.push("/admin/products");
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-lg font-semibold">
        Loading Product...
      </div>
    );
  }

  return (
    <div className="max-w-5xl">
      <h1 className="mb-8 text-3xl font-bold">
        Edit Product
      </h1>

      <div className="space-y-6 rounded-xl bg-white p-6 shadow">

        {/* Product Name */}
        <div>
          <label className="mb-2 block font-medium">
            Product Name
          </label>

          <input
            type="text"
            name="name"
            value={product.name}
            onChange={handleChange}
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
              value={product.category}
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
              value={product.brand}
              onChange={handleChange}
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
          {product.product_images.length > 0 && (
            <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">

              {product.product_images.map(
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
                        className="h-40 w-full bg-white object-contain p-2"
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

                    {/* Image Action */}
                    <div className="p-2">

                      {product.image === imageUrl ? (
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

          {/* Add Image */}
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
  Manage product images and set your preferred main image.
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
              checked={product.slider_enabled}
              onChange={handleChange}
              className="h-5 w-5"
            />

            <span className="font-medium">
              Enable Image Slider
            </span>

          </label>

          {product.slider_enabled && (
            <div className="mt-4 max-w-xs">

              <label className="mb-2 block text-sm font-medium">
                Slide Duration
              </label>

              <select
                name="slider_interval"
                value={product.slider_interval}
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
                Product images automatically change at
                the selected interval.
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
            value={product.description}
            onChange={handleChange}
            rows={5}
            className="w-full rounded-lg border p-3"
          />
        </div>

        {/* Affiliate Store + URL */}
        <div className="grid gap-6 md:grid-cols-2">

          <div>
            <label className="mb-2 block font-medium">
              Affiliate Store
            </label>

            <select
              name="affiliate_store"
              value={product.affiliate_store}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
            >
              <option>Amazon</option>
              <option>Flipkart</option>
              <option>Myntra</option>
              <option>Ajio</option>
              <option>Meesho</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Affiliate URL
            </label>

            <input
              type="url"
              name="affiliate_url"
              value={product.affiliate_url}
              onChange={handleChange}
              placeholder="https://..."
              className="w-full rounded-lg border p-3"
            />
          </div>

        </div>

        {/* Options */}
        <div className="flex flex-wrap gap-6">

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="featured"
              checked={product.featured}
              onChange={handleChange}
            />
            Featured
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="trending"
              checked={product.trending}
              onChange={handleChange}
            />
            Trending
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="in_stock"
              checked={product.in_stock}
              onChange={handleChange}
            />
            In Stock
          </label>

        </div>

        {/* Update */}
        <button
          type="button"
          onClick={handleUpdate}
          disabled={saving || uploading}
          className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {saving
            ? "Updating..."
            : "Update Product"}
        </button>

      </div>
    </div>
  );
}
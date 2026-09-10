"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function HomepagePage() {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    hero_title: "",
    hero_subtitle: "",
    hero_button_text: "",
    hero_button_link: "",
    hero_image: "",
    hero_enabled: true,
  });

  useEffect(() => {
    fetchHomepage();
  }, []);

  async function fetchHomepage() {
    setLoading(true);

    const { data, error } = await supabase
      .from("homepage")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error) {
      alert(error.message);
      setLoading(false);
      return;
    }

    if (data) {
      setForm({
        hero_title: data.hero_title || "",
        hero_subtitle: data.hero_subtitle || "",
        hero_button_text: data.hero_button_text || "",
        hero_button_link: data.hero_button_link || "",
        hero_image: data.hero_image || "",
        hero_enabled: data.hero_enabled ?? true,
      });
    }

    setLoading(false);
  }

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    const fileName = `hero-${Date.now()}.${file.name
      .split(".")
      .pop()}`;

    const { error } = await supabase.storage
      .from("homepage")
      .upload(fileName, file);

    if (error) {
      alert(error.message);
      return;
    }

    const { data } = supabase.storage
      .from("homepage")
      .getPublicUrl(fileName);

    setForm((prev) => ({
      ...prev,
      hero_image: data.publicUrl,
    }));

    alert("Hero Image Uploaded Successfully ✅");
  }

  async function handleSave() {
    setLoading(true);

    const { data } = await supabase
      .from("homepage")
      .select("id")
      .limit(1)
      .maybeSingle();

    let error;

    if (data) {
      ({ error } = await supabase
        .from("homepage")
        .update({
          hero_title: form.hero_title,
          hero_subtitle: form.hero_subtitle,
          hero_button_text: form.hero_button_text,
          hero_button_link: form.hero_button_link,
          hero_image: form.hero_image,
          hero_enabled: form.hero_enabled,
        })
        .eq("id", data.id));
    } else {
      ({ error } = await supabase
        .from("homepage")
        .insert({
          hero_title: form.hero_title,
          hero_subtitle: form.hero_subtitle,
          hero_button_text: form.hero_button_text,
          hero_button_link: form.hero_button_link,
          hero_image: form.hero_image,
          hero_enabled: form.hero_enabled,
        }));
    }

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Homepage Updated Successfully ✅");
  }

  if (loading) {
    return <p>Loading Homepage...</p>;
  }

  return (
    <div className="max-w-5xl">
      <h1 className="mb-8 text-3xl font-bold">
        Homepage Settings
      </h1>

      <div className="space-y-8 rounded-xl bg-white p-6 shadow">

        <div>
          <h2 className="mb-4 text-xl font-semibold">
            Hero Section
          </h2>

          {/* HERO ON / OFF */}
          <div className="mb-6 flex items-center justify-between rounded-xl border bg-gray-50 p-4">
            <div>
              <p className="font-semibold text-gray-900">
                Hero Banner
              </p>

              <p className="text-sm text-gray-500">
  {form.hero_enabled
    ? "The hero banner is currently active on your website."
    : "The hero banner is currently inactive on your website."}
</p>
            </div>

            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  hero_enabled: !prev.hero_enabled,
                }))
              }
              className={`relative h-7 w-14 rounded-full transition ${
                form.hero_enabled
                  ? "bg-green-500"
                  : "bg-gray-300"
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
                  form.hero_enabled
                    ? "left-8"
                    : "left-1"
                }`}
              />
            </button>
          </div>

          <div className="mb-6">
            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                form.hero_enabled
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {form.hero_enabled ? "🟢 SHOW ON WEBSITE" : "🔴 HIDE FROM WEBSITE"}
            </span>
          </div>

          <div className="grid gap-6">

            <input
              type="text"
              value={form.hero_title}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  hero_title: e.target.value,
                }))
              }
              placeholder="Hero Title"
              className="rounded-lg border p-3"
            />

            <textarea
              value={form.hero_subtitle}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  hero_subtitle: e.target.value,
                }))
              }
              placeholder="Hero Subtitle"
              rows={4}
              className="rounded-lg border p-3"
            />

            <input
              type="text"
              value={form.hero_button_text}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  hero_button_text: e.target.value,
                }))
              }
              placeholder="Button Text"
              className="rounded-lg border p-3"
            />

            <input
              type="text"
              value={form.hero_button_link}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  hero_button_link: e.target.value,
                }))
              }
              placeholder="Button Link (Example: /products)"
              className="rounded-lg border p-3"
            />

            <div>
              <label className="mb-2 block font-medium">
                Hero Image
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full rounded-lg border p-3"
              />

              {form.hero_image && (
                <img
                  src={form.hero_image}
                  alt="Hero Preview"
                  className="mt-4 h-48 rounded-lg border object-cover"
                />
              )}
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
        >
          Save Homepage
        </button>

      </div>
    </div>
  );
}
"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Plus, Save, Trash2, Upload, X } from "lucide-react";
import { errorMessage, uploadImage, useAdminSync, useSiteData } from "@/lib/adminStore";
import { Car, CarImage, FuelType, TransmissionType } from "@/lib/cars";
import AdminSidebarShell from "@/components/admin/AdminSidebarShell";

interface AdminCarEditorProps {
  slug: string;
}

export default function AdminCarEditor({ slug }: AdminCarEditorProps) {
  const router = useRouter();
  const [data, setData] = useSiteData();
  const isNew = slug === "new";
  const existingCar = isNew ? undefined : data.cars.find((c) => c.slug === slug);

  const [darkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem("bth_admin_theme") === "dark";
    } catch {
      return false;
    }
  });

  const [name, setName] = useState(existingCar?.name ?? "");
  const [carSlug, setCarSlug] = useState(existingCar?.slug ?? "");
  const [subtitle, setSubtitle] = useState(
    existingCar?.subtitle ?? "5 Seater · Sedan"
  );
  const [seatingCapacity, setSeatingCapacity] = useState(
    existingCar?.seatingCapacity ?? "5 Seater"
  );
  const [fuelType, setFuelType] = useState<FuelType>(
    existingCar?.fuelType ?? "Petrol"
  );
  const [transmission, setTransmission] = useState<TransmissionType>(
    existingCar?.transmission ?? "Manual"
  );
  const [description, setDescription] = useState(
    existingCar?.description ?? ""
  );
  const [keyFeaturesInput, setKeyFeaturesInput] = useState(
    (existingCar?.keyFeatures ?? ["AC", "GPS", "Bluetooth"]).join(", ")
  );
  const [allFeaturesInput, setAllFeaturesInput] = useState(
    (
      existingCar?.allFeatures ?? [
        "Air Conditioning",
        "GPS Navigation",
        "Bluetooth Audio",
      ]
    ).join(", ")
  );
  const [carImages, setCarImages] = useState<CarImage[]>(
    existingCar?.images ?? []
  );
  const [carFaqs, setCarFaqs] = useState<
    { id: string; question: string; answer: string }[]
  >(
    existingCar?.faqs ?? [
      { id: "car-faq-1", question: "", answer: "" },
    ]
  );
  const [whyChooseItems, setWhyChooseItems] = useState<
    { title: string; description: string }[]
  >(
    existingCar?.whyChoose ?? [
      {
        title: `${existingCar?.seatingCapacity ?? "5 Seater"} Cabin Space`,
        description:
          "Comfortable seating and practical luggage room for family trips and outstation drives.",
      },
      {
        title: `${existingCar?.transmission ?? "Manual"} Handling`,
        description:
          "Smooth, dependable drive quality across Kolkata city roads and Bengal hill routes.",
      },
    ]
  );
  const [savedToast, setSavedToast] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  const adminSync = useAdminSync();
  const errorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showError = (message: string) => {
    setErrorToast(message);
    if (errorTimer.current) clearTimeout(errorTimer.current);
    // Long enough to read; it can also be dismissed by clicking it.
    errorTimer.current = setTimeout(() => setErrorToast(null), 15000);
  };

  const shellBg = darkMode
    ? "bg-[#090F1D] text-slate-100"
    : "bg-[#F8FAFC] text-slate-900";
  const surface = darkMode
    ? "bg-[#131C31] border-[#24324B]"
    : "bg-white border-slate-200";
  const headingText = darkMode ? "text-white" : "text-neutral-950";
  const mutedText = darkMode ? "text-slate-400" : "text-slate-500";
  const inputCls = darkMode
    ? "w-full rounded-[4px] border border-[#24324B] bg-[#0B1221] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
    : "w-full rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-neutral-950 focus:outline-none";

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || saving) return;
    if (uploading > 0) {
      showError("Please wait for image uploads to finish.");
      return;
    }

    const cleanSlug =
      (carSlug || name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || `car-${Date.now()}`;

    const keyFeatures = keyFeaturesInput
      .split(",")
      .map((f) => f.trim())
      .filter(Boolean);

    const allFeatures = allFeaturesInput
      .split(",")
      .map((f) => f.trim())
      .filter(Boolean);

    const baseImages: CarImage[] = carImages.map((img, i) => ({
      ...img,
      alt: img.alt || `${name.trim()} photo ${i + 1}`,
    }));

    const updatedCar: Car = {
      slug: cleanSlug,
      name: name.trim(),
      subtitle: subtitle.trim() || `${seatingCapacity} · Car`,
      seatingCapacity: seatingCapacity.trim() || "5 Seater",
      fuelType,
      transmission,
      description:
        description.trim() ||
        "Clean, comfortable vehicle ready for city and outstation journeys across Bengal.",
      keyFeatures: keyFeatures.length > 0 ? keyFeatures : ["AC", "GPS"],
      allFeatures:
        allFeatures.length > 0
          ? allFeatures
          : ["Air Conditioning", "GPS Navigation"],
      whyChoose: whyChooseItems.filter(
        (item) => item.title.trim() || item.description.trim()
      ),
      faqs: carFaqs.filter(
        (item) => item.question.trim() || item.answer.trim()
      ),
      images: baseImages,
    };

    const existingIndex = isNew ? -1 : data.cars.findIndex((c) => c.slug === slug);
    const slugTaken = data.cars.some(
      (c, i) => c.slug === cleanSlug && i !== existingIndex
    );
    if (slugTaken || cleanSlug === "new") {
      showError(`The URL slug "${cleanSlug}" is already in use. Please choose another.`);
      return;
    }
    if (carImages.length === 0) {
      showError("Please upload at least one car image.");
      return;
    }
    const nextCars =
      !isNew && existingIndex !== -1
        ? data.cars.map((c, i) =>
            i === existingIndex
              ? { ...updatedCar, isActive: c.isActive ?? true }
              : c
          )
        : [...data.cars, { ...updatedCar, isActive: true }];

    setSaving(true);
    const ok = await setData({ ...data, cars: nextCars });
    setSaving(false);
    if (!ok) {
      // The store keeps the server's reason, e.g. "Seating: Must be at most 40 characters".
      const reason = adminSync.lastError()?.replace(/^Could not save changes: /, "");
      adminSync.clearError();
      showError(`Could not save the car${reason ? `: ${reason}` : ". Please check the details and try again."}`);
      return;
    }
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      router.push("/admin");
    }, 900);
  };

  return (
    <AdminSidebarShell activeSection="cars" darkMode={darkMode}>
      <div className={`min-h-screen ${shellBg}`}>
      <header className={`sticky top-0 z-30 border-b px-4 py-3.5 sm:px-6 ${surface}`}>
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-xs font-semibold ${
                darkMode
                  ? "border-[#24324B] bg-[#0F172A] text-slate-200 hover:bg-[#1B2742]"
                  : "border-slate-200 bg-slate-50 text-neutral-950 hover:bg-slate-100"
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Admin</span>
            </Link>
            <h1 className={`text-base font-bold sm:text-lg ${headingText}`}>
              {isNew ? "Add New Car" : `Edit ${existingCar?.name ?? "Car"}`}
            </h1>
          </div>

          {errorToast && (
            <button
              type="button"
              role="alert"
              title="Dismiss"
              onClick={() => setErrorToast(null)}
              className="inline-flex max-w-full items-center gap-1.5 rounded-[4px] bg-amber-400 px-3 py-1.5 text-left text-xs font-semibold text-neutral-950"
            >
              {errorToast}
              <X className="h-3.5 w-3.5 shrink-0" />
            </button>
          )}

          {savedToast && (
            <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-green-600 px-3 py-1.5 text-xs font-semibold text-white">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Saved! Returning to Admin...
            </span>
          )}
        </div>
      </header>

      <form
        onSubmit={handleSave}
        className="grid w-full grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-12"
      >
        <div className="space-y-5 lg:col-span-8">
          <div className={`space-y-4 rounded-[4px] border p-5 ${surface}`}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                  Car Name *
                </label>
                <input
                  required
                  className={inputCls}
                  placeholder="e.g. Toyota Innova Crysta"
                  value={name}
                  maxLength={120}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (isNew) {
                      setCarSlug(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/^-|-$/g, "")
                      );
                    }
                  }}
                />
              </div>
              <div>
                <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                  URL Slug
                </label>
                <input
                  className={`${inputCls} font-mono text-xs`}
                  placeholder="toyota-innova-crysta"
                  value={carSlug}
                  maxLength={120}
                  onChange={(e) => setCarSlug(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                  Subtitle
                </label>
                <input
                  className={inputCls}
                  value={subtitle}
                  maxLength={160}
                  onChange={(e) => setSubtitle(e.target.value)}
                />
              </div>
              <div>
                <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                  Seating
                </label>
                <input
                  className={inputCls}
                  value={seatingCapacity}
                  maxLength={40}
                  onChange={(e) => setSeatingCapacity(e.target.value)}
                />
              </div>
              <div>
                <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                  Fuel Type
                </label>
                <select
                  className={inputCls}
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value as FuelType)}
                >
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Electric">Electric</option>
                </select>
              </div>
              <div>
                <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                  Transmission
                </label>
                <select
                  className={inputCls}
                  value={transmission}
                  onChange={(e) =>
                    setTransmission(e.target.value as TransmissionType)
                  }
                >
                  <option value="Manual">Manual</option>
                  <option value="Automatic">Automatic</option>
                </select>
              </div>
            </div>

            <div>
              <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                Description
              </label>
              <textarea
                rows={3}
                className={inputCls}
                placeholder="Describe comfort, cabin space, and ideal routes..."
                value={description}
                maxLength={5000}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                Key Features (comma separated)
              </label>
              <input
                className={inputCls}
                value={keyFeaturesInput}
                onChange={(e) => setKeyFeaturesInput(e.target.value)}
              />
            </div>

            <div>
              <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                All Features (comma separated)
              </label>
              <textarea
                rows={2}
                className={inputCls}
                value={allFeaturesInput}
                onChange={(e) => setAllFeaturesInput(e.target.value)}
              />
            </div>
          </div>

          {/* Why Choose This Car */}
          <div className={`space-y-4 rounded-[4px] border p-5 ${surface}`}>
            <div className="flex items-center justify-between">
              <h2 className={`text-sm font-bold ${headingText}`}>
                Why Choose This Car
              </h2>
              <button
                type="button"
                onClick={() =>
                  setWhyChooseItems((prev) => [
                    ...prev,
                    { title: "", description: "" },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-[4px] bg-amber-400 px-3 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-amber-300 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Reason</span>
              </button>
            </div>
            <div className="space-y-3">
              {whyChooseItems.map((item, idx) => (
                <div
                  key={idx}
                  className={`space-y-2 rounded-[4px] border p-3.5 ${
                    darkMode
                      ? "border-[#24324B] bg-[#0F172A]"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-semibold ${mutedText}`}>
                      Reason #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setWhyChooseItems((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      className="rounded-[4px] p-1 text-amber-600 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    className={inputCls}
                    placeholder="Reason Title"
                    value={item.title}
                    maxLength={200}
                    onChange={(e) => {
                      const next = [...whyChooseItems];
                      next[idx] = { ...item, title: e.target.value };
                      setWhyChooseItems(next);
                    }}
                  />
                  <textarea
                    rows={2}
                    className={inputCls}
                    placeholder="Reason description..."
                    value={item.description}
                    maxLength={2000}
                    onChange={(e) => {
                      const next = [...whyChooseItems];
                      next[idx] = { ...item, description: e.target.value };
                      setWhyChooseItems(next);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className={`space-y-4 rounded-[4px] border p-5 ${surface}`}>
            <div className="flex items-center justify-between">
              <h2 className={`text-sm font-bold ${headingText}`}>
                Car FAQs ({carFaqs.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  setCarFaqs((prev) => [
                    ...prev,
                    { id: `car-faq-${Date.now()}`, question: "", answer: "" },
                  ])
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] bg-amber-400 px-2.5 py-1 text-xs font-semibold text-neutral-950 hover:bg-amber-300"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add FAQ</span>
              </button>
            </div>

            <div className="space-y-3">
              {carFaqs.map((item, idx) => (
                <div
                  key={item.id}
                  className={`space-y-2 rounded-[4px] border p-3 ${
                    darkMode
                      ? "border-[#24324B] bg-[#0F172A]"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-semibold ${mutedText}`}>
                      FAQ #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setCarFaqs((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="cursor-pointer text-xs font-semibold text-red-500 hover:text-red-400"
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    className={`w-full rounded-[4px] border px-3 py-1.5 text-sm outline-none ${inputCls}`}
                    placeholder="Question"
                    value={item.question}
                    maxLength={300}
                    onChange={(e) => {
                      const next = [...carFaqs];
                      next[idx] = { ...item, question: e.target.value };
                      setCarFaqs(next);
                    }}
                  />
                  <textarea
                    rows={2}
                    className={`w-full rounded-[4px] border px-3 py-1.5 text-sm outline-none ${inputCls}`}
                    placeholder="Answer"
                    value={item.answer}
                    maxLength={2000}
                    onChange={(e) => {
                      const next = [...carFaqs];
                      next[idx] = { ...item, answer: e.target.value };
                      setCarFaqs(next);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-4">
          <div className={`space-y-4 rounded-[4px] border p-5 ${surface}`}>
            <div className="flex items-center justify-between">
              <h2 className={`text-sm font-bold ${headingText}`}>
                Car Images ({carImages.length})
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {carImages.map((img, idx) => (
                <div
                  key={idx}
                  className={`relative overflow-hidden rounded-[4px] border ${
                    darkMode
                      ? "border-[#24324B] bg-[#0F172A]"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full">
                    <Image
                      src={img.src}
                      alt={img.alt || `Car photo ${idx + 1}`}
                      fill
                      sizes="160px"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setCarImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={`Remove image ${idx + 1}`}
                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-[4px] bg-amber-400 text-neutral-950 hover:bg-amber-300 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                  <input
                    className={`w-full border-t px-2 py-1 text-[11px] focus:outline-none ${
                      darkMode
                        ? "border-[#24324B] bg-[#0B1221] text-slate-200"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                    value={img.label}
                    maxLength={100}
                    placeholder="Label"
                    onChange={(e) => {
                      const next = [...carImages];
                      next[idx] = { ...img, label: e.target.value };
                      setCarImages(next);
                    }}
                  />
                </div>
              ))}
            </div>

            <div>
              <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                Upload Multiple Car Images
              </label>
              <label
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-dashed px-3 py-2.5 text-xs font-semibold transition-colors ${
                  darkMode
                    ? "border-[#24324B] bg-[#0B1221] text-slate-200 hover:bg-[#1B2742]"
                    : "border-slate-300 bg-slate-50 text-neutral-950 hover:bg-slate-100"
                }`}
              >
                <Upload className="h-4 w-4 text-amber-600" />
                <span>
                  {uploading > 0
                    ? `Uploading ${uploading} image${uploading > 1 ? "s" : ""}...`
                    : "Choose Images (Multiple)"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    if (files.length === 0) return;
                    e.target.value = "";
                    setUploading((n) => n + files.length);
                    files.forEach(async (file) => {
                      try {
                        const url = await uploadImage(file, "cars");
                        setCarImages((prev) => [
                          ...prev,
                          {
                            src: url,
                            alt: `${name.trim() || "Car"} photo`,
                            label: `Photo ${prev.length + 1}`,
                          },
                        ]);
                      } catch (err) {
                        showError(`${file.name}: ${errorMessage(err)}`);
                      } finally {
                        setUploading((n) => n - 1);
                      }
                    });
                  }}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={saving || uploading > 0}
              aria-busy={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-[4px] bg-amber-400 px-4 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-amber-300 cursor-pointer disabled:cursor-wait disabled:opacity-70"
            >
              <Save className="h-4 w-4" />
              <span>
                {saving ? "Saving..." : isNew ? "Add Car to Fleet" : "Save Car Changes"}
              </span>
            </button>
          </div>
        </div>
      </form>
      </div>
    </AdminSidebarShell>
  );
}

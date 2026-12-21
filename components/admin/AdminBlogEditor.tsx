"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bold,
  CheckCircle2,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  RemoveFormatting,
  Save,
  Underline,
  Upload,
  X,
} from "lucide-react";
import { errorMessage, uploadImage, useAdminSync, useSiteData } from "@/lib/adminStore";
import { escapeHtml, htmlToSections } from "@/lib/adminUtils";
import { BlogPost } from "@/lib/blog";
import AdminSidebarShell from "@/components/admin/AdminSidebarShell";

interface AdminBlogEditorProps {
  slug: string;
}

export default function AdminBlogEditor({ slug }: AdminBlogEditorProps) {
  const router = useRouter();
  const [data, setData] = useSiteData();
  const isNew = slug === "new";
  const existingPost = isNew
    ? undefined
    : data.blogPosts.find((p) => p.slug === slug);

  const [darkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem("bth_admin_theme") === "dark";
    } catch {
      return false;
    }
  });

  const [title, setTitle] = useState(existingPost?.title ?? "");
  const [postSlug, setPostSlug] = useState(existingPost?.slug ?? "");
  const [category, setCategory] = useState(
    existingPost?.category ?? "Travel Guide"
  );
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [newCategoryInput, setNewCategoryInput] = useState("");
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [tagsInput, setTagsInput] = useState(
    (existingPost?.tags ?? ["Bengal", "Road Trip"]).join(", ")
  );
  const readTime = existingPost?.readTime ?? "4 min read";
  const publishedAt = existingPost?.publishedAt ?? "December 10, 2026";
  const [status, setStatus] = useState<"Published" | "Draft">(
    existingPost?.status ?? "Published"
  );
  const [excerpt, setExcerpt] = useState(existingPost?.excerpt ?? "");
  const [imageSrc, setImageSrc] = useState(existingPost?.image.src ?? "");
  const [imageAlt, setImageAlt] = useState(existingPost?.image.alt ?? "");
  const [metaTitle, setMetaTitle] = useState(
    existingPost?.metaTitle ?? existingPost?.title ?? ""
  );
  const [metaDescription, setMetaDescription] = useState(
    existingPost?.metaDescription ?? existingPost?.excerpt ?? ""
  );
  const [blogContent, setBlogContent] = useState(
    existingPost?.sections
      .map((s) =>
        [
          s.heading ? `<h2>${escapeHtml(s.heading)}</h2>` : "",
          ...s.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`),
        ].join("")
      )
      .join("") ?? ""
  );
  const [savedToast, setSavedToast] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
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
    if (!title.trim() || saving) return;
    if (uploading) {
      showError("Please wait for the image upload to finish.");
      return;
    }

    const cleanSlug =
      (postSlug || title)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || `post-${Date.now()}`;

    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const contentSections = htmlToSections(blogContent);

    const updatedPost: BlogPost = {
      slug: cleanSlug,
      title: title.trim(),
      category: category.trim() || "Travel Guide",
      readTime: readTime.trim() || "4 min read",
      publishedAt: publishedAt.trim() || "December 10, 2026",
      excerpt: excerpt.trim(),
      tags: parsedTags,
      metaTitle: metaTitle.trim() || title.trim(),
      metaDescription: metaDescription.trim() || excerpt.trim(),
      status,
      image: {
        src: imageSrc.trim(),
        alt: imageAlt.trim() || title.trim(),
      },
      sections:
        contentSections.length > 0
          ? contentSections
          : [{ paragraphs: [excerpt.trim() || title.trim()] }],
    };

    const existingIndex = isNew
      ? -1
      : data.blogPosts.findIndex((p) => p.slug === slug);
    const slugTaken = data.blogPosts.some(
      (p, i) => p.slug === cleanSlug && i !== existingIndex
    );
    if (slugTaken || cleanSlug === "new") {
      showError(`The URL slug "${cleanSlug}" is already in use. Please choose another.`);
      return;
    }
    if (!imageSrc.trim()) {
      showError("Please upload a featured image.");
      return;
    }
    const nextPosts =
      !isNew && existingIndex !== -1
        ? data.blogPosts.map((p, i) => (i === existingIndex ? updatedPost : p))
        : [updatedPost, ...data.blogPosts];

    setSaving(true);
    const ok = await setData({ ...data, blogPosts: nextPosts });
    setSaving(false);
    if (!ok) {
      // The store keeps the server's reason, e.g. "Seating: Must be at most 40 characters".
      const reason = adminSync.lastError()?.replace(/^Could not save changes: /, "");
      adminSync.clearError();
      showError(`Could not save the post${reason ? `: ${reason}` : ". Please check the details and try again."}`);
      return;
    }
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      router.push("/admin");
    }, 900);
  };

  return (
    <AdminSidebarShell activeSection="blog" darkMode={darkMode}>
      <div className={`min-h-screen ${shellBg}`}>
      {/* Top Bar */}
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
              {isNew ? "Add New Blog Post" : "Edit Blog Post"}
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
        {/* Left Main Content Column (WordPress Style) */}
        <div className="space-y-5 lg:col-span-8">
          <div className={`space-y-4 rounded-[4px] border p-5 ${surface}`}>
            <div>
              <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                Post Title *
              </label>
              <input
                required
                className={`${inputCls} text-base font-semibold`}
                placeholder="Enter blog post title..."
                value={title}
                maxLength={200}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (isNew) {
                    setPostSlug(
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
                placeholder="darjeeling-road-trip-guide"
                value={postSlug}
                maxLength={120}
                onChange={(e) => setPostSlug(e.target.value)}
              />
            </div>

            <div>
              <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                Excerpt / Summary
              </label>
              <textarea
                rows={2}
                className={inputCls}
                placeholder="Short summary shown on blog cards..."
                value={excerpt}
                maxLength={1000}
                onChange={(e) => setExcerpt(e.target.value)}
              />
            </div>
          </div>

          {/* Unified Rich-Text Blog Editor */}
          <div className={`space-y-3 rounded-[4px] border p-5 ${surface}`}>
            <h2 className={`text-sm font-bold ${headingText}`}>
              Blog Content
            </h2>

            <div>
              {/* Rich Text (WYSIWYG) Toolbar */}
              <div
                className={`flex flex-wrap items-center gap-1 rounded-t-[4px] border border-b-0 px-2 py-1.5 ${
                  darkMode
                    ? "border-[#24324B] bg-[#131C31]"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                {[
                  { label: "H1", icon: Heading1, cmd: "formatBlock", val: "H1" },
                  { label: "H2", icon: Heading2, cmd: "formatBlock", val: "H2" },
                  { label: "H3", icon: Heading3, cmd: "formatBlock", val: "H3" },
                  { label: "Bold", icon: Bold, cmd: "bold" },
                  { label: "Italic", icon: Italic, cmd: "italic" },
                  { label: "Underline", icon: Underline, cmd: "underline" },
                  {
                    label: "Bullet List (ul/li)",
                    icon: List,
                    cmd: "insertUnorderedList",
                  },
                  {
                    label: "Numbered List (ol/li)",
                    icon: ListOrdered,
                    cmd: "insertOrderedList",
                  },
                  {
                    label: "Clear Formatting",
                    icon: RemoveFormatting,
                    cmd: "removeFormat",
                  },
                ].map((tool) => {
                  const ToolIcon = tool.icon;
                  return (
                    <button
                      key={tool.label}
                      type="button"
                      title={tool.label}
                      aria-label={tool.label}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        document.execCommand(tool.cmd, false, tool.val);
                      }}
                      className={`rounded-[4px] p-1.5 text-xs transition-colors cursor-pointer ${
                        darkMode
                          ? "text-slate-300 hover:bg-[#1B2742] hover:text-white"
                          : "text-slate-700 hover:bg-slate-200/70 hover:text-neutral-950"
                      }`}
                    >
                      <ToolIcon className="h-3.5 w-3.5" />
                    </button>
                  );
                })}
                <button
                  type="button"
                  title="Insert Link"
                  aria-label="Insert Link"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    const url = window.prompt("Enter link URL (https://...):");
                    if (url) {
                      document.execCommand("createLink", false, url);
                    }
                  }}
                  className={`rounded-[4px] p-1.5 text-xs transition-colors cursor-pointer ${
                    darkMode
                      ? "text-slate-300 hover:bg-[#1B2742] hover:text-white"
                      : "text-slate-700 hover:bg-slate-200/70 hover:text-neutral-950"
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div
                contentEditable
                suppressContentEditableWarning
                dangerouslySetInnerHTML={{ __html: blogContent }}
                onBlur={(e) => setBlogContent(e.currentTarget.innerHTML)}
                className={`min-h-[300px] w-full rounded-b-[4px] border px-4 py-3 text-sm leading-relaxed outline-none [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-amber-600 [&_a]:underline ${
                  darkMode
                    ? "border-[#24324B] bg-[#0B1221] text-slate-100 focus:border-amber-500"
                    : "border-slate-200 bg-white text-slate-800 focus:border-neutral-950"
                }`}
              />
            </div>
          </div>

          {/* SEO Meta Box */}
          <div className={`space-y-4 rounded-[4px] border p-5 ${surface}`}>
            <h2 className={`text-sm font-bold ${headingText}`}>
              SEO Meta Title &amp; Description
            </h2>
            <div>
              <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                Meta Title
              </label>
              <input
                className={inputCls}
                placeholder="SEO Meta Title"
                value={metaTitle}
                maxLength={200}
                onChange={(e) => setMetaTitle(e.target.value)}
              />
            </div>
            <div>
              <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                Meta Description
              </label>
              <textarea
                rows={2}
                className={inputCls}
                placeholder="SEO Meta Description (140–160 characters recommended)"
                value={metaDescription}
                maxLength={400}
                onChange={(e) => setMetaDescription(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Right Sidebar (Publish, Category, Tags, Featured Image) */}
        <div className="space-y-5 lg:col-span-4">
          {/* Publish Box */}
          <div className={`space-y-4 rounded-[4px] border p-5 ${surface}`}>
            <h2 className={`text-sm font-bold ${headingText}`}>Publish</h2>
            <div>
              <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                Status
              </label>
              <select
                className={inputCls}
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "Published" | "Draft")
                }
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={saving || uploading}
              aria-busy={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-[4px] bg-amber-400 px-4 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-amber-300 cursor-pointer disabled:cursor-wait disabled:opacity-70"
            >
              <Save className="h-4 w-4" />
              <span>
                {saving ? "Saving..." : isNew ? "Publish Post" : "Update Post"}
              </span>
            </button>
          </div>

          {/* Category & Tags */}
          <div className={`space-y-4 rounded-[4px] border p-5 ${surface}`}>
            <h2 className={`text-sm font-bold ${headingText}`}>
              Category &amp; Tags
            </h2>
            <div>
              <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                Category
              </label>
              <select
                className={inputCls}
                value={category}
                onChange={(e) => {
                  if (e.target.value === "__custom__") {
                    setShowCustomCategory(true);
                  } else {
                    setShowCustomCategory(false);
                    setCategory(e.target.value);
                  }
                }}
              >
                {Array.from(
                  new Set([
                    "Travel Guide",
                    "Hill Travel",
                    "Road Trips",
                    "City Travel",
                    "Weekend Escapes",
                    ...data.blogPosts.map((p) => p.category),
                    ...customCategories,
                    category,
                  ])
                )
                  .filter(Boolean)
                  .map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                <option value="__custom__">+ Create Custom Category</option>
              </select>
              {showCustomCategory && (
                <div className="mt-2 flex gap-2">
                  <input
                    className={inputCls}
                    placeholder="New category name"
                    value={newCategoryInput}
                    maxLength={80}
                    onChange={(e) => setNewCategoryInput(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = newCategoryInput.trim();
                      if (!trimmed) return;
                      setCustomCategories((prev) => [...prev, trimmed]);
                      setCategory(trimmed);
                      setNewCategoryInput("");
                      setShowCustomCategory(false);
                    }}
                    className="shrink-0 rounded-[4px] bg-amber-400 px-3 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-300 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>
            <div>
              <label className={`mb-1 block text-xs font-semibold ${mutedText}`}>
                Tags (comma separated)
              </label>
              <input
                className={inputCls}
                placeholder="Darjeeling, 7-Seater, Hill Route"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </div>
          </div>

          {/* Featured Image */}
          <div className={`space-y-3 rounded-[4px] border p-5 ${surface}`}>
            <h2 className={`flex items-center gap-2 text-sm font-bold ${headingText}`}>
              <ImageIcon className="h-4 w-4 text-amber-600" />
              <span>Featured Image</span>
            </h2>
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] border border-slate-200 bg-slate-100">
              {imageSrc ? (
                <Image
                  src={imageSrc}
                  alt={imageAlt || title || "Featured preview"}
                  fill
                  sizes="320px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-slate-400">
                  <ImageIcon className="h-8 w-8" />
                </div>
              )}
            </div>
            <label
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-dashed px-3 py-2.5 text-xs font-semibold transition-colors ${
                darkMode
                  ? "border-[#24324B] bg-[#0B1221] text-slate-200 hover:bg-[#1B2742]"
                  : "border-slate-300 bg-slate-50 text-neutral-950 hover:bg-slate-100"
              }`}
            >
              <Upload className="h-4 w-4 text-amber-600" />
              <span>{uploading ? "Uploading..." : "Upload Featured Image"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  e.target.value = "";
                  setUploading(true);
                  try {
                    setImageSrc(await uploadImage(file, "blog"));
                  } catch (err) {
                    showError(errorMessage(err));
                  } finally {
                    setUploading(false);
                  }
                }}
              />
            </label>
            <input
              className={inputCls}
              placeholder="Image Alt Text"
              value={imageAlt}
              maxLength={300}
              onChange={(e) => setImageAlt(e.target.value)}
            />
          </div>
        </div>
      </form>
      </div>
    </AdminSidebarShell>
  );
}

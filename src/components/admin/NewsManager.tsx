"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import {
  deleteNewsAction,
  saveNewsAction,
  toggleNewsStatusAction,
} from "@/app/admin/actions/news";
import {
  FormField,
  ImagePickerField,
  INPUT_CLASS,
  StatusBanner,
} from "@/components/admin/AdminFormPrimitives";
import { normalizeSlug, type NewsArticleRecord } from "@/lib/cms/schemas";

const CATEGORIES: Array<NewsArticleRecord["category"]> = [
  "Campus Notices",
  "BSIT",
  "Senior High",
  "Basic Education",
];

function createEmptyNewsDraft(sortOrder: number): NewsArticleRecord {
  return {
    slug: "",
    title: "",
    category: "Campus Notices",
    status: "draft",
    publishedLabel: new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
    sortOrder,
    summary: "",
    image: "/images/news-bonifacio.jpg",
    imageAlt: "",
    imageContain: false,
    sourceUrl: "",
    isSample: false,
    paragraphs: [""],
  };
}

export function NewsManager({ initialArticles }: { initialArticles: NewsArticleRecord[] }) {
  const router = useRouter();
  const [filterCat, setFilterCat] = useState<string>("All");
  const [editing, setEditing] = useState<NewsArticleRecord | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(
    null
  );

  const visibleArticles =
    filterCat === "All"
      ? initialArticles
      : initialArticles.filter((a) => a.category === filterCat);

  const openNew = () => {
    setEditing(createEmptyNewsDraft(initialArticles.length));
    setSlugTouched(false);
    setFeedback(null);
  };

  const openEdit = (article: NewsArticleRecord) => {
    setEditing({
      ...article,
      sourceUrl: article.sourceUrl ?? "",
      paragraphs: [...article.paragraphs],
    });
    setSlugTouched(true);
    setFeedback(null);
  };

  const handleTitleChange = (title: string) => {
    if (!editing) return;
    setEditing({
      ...editing,
      title,
      slug: !slugTouched && !editing.dbId ? normalizeSlug(title) : editing.slug,
    });
  };

  const handleSave = async (targetStatus: "published" | "draft") => {
    if (!editing) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await saveNewsAction({ ...editing, status: targetStatus });
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Failed to save article." });
      } else {
        setFeedback({
          kind: "success",
          message:
            targetStatus === "published"
              ? "Announcement saved and published live."
              : "Announcement saved as draft.",
        });
        setEditing(null);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStatus = async (article: NewsArticleRecord) => {
    if (!article.dbId) return;
    setBusy(true);
    setFeedback(null);
    const nextStatus = article.status === "published" ? "draft" : "published";
    try {
      const res = await toggleNewsStatusAction(article.dbId, nextStatus, article.slug);
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Failed to update status." });
      } else {
        setFeedback({
          kind: "success",
          message: `Moved "${article.title}" to ${nextStatus}.`,
        });
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (article: NewsArticleRecord) => {
    if (!article.dbId) return;
    if (!window.confirm(`Delete "${article.title}" permanently?`)) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await deleteNewsAction(article.dbId, article.slug);
      if (!res.ok) {
        setFeedback({ kind: "error", message: res.error ?? "Failed to delete." });
      } else {
        setFeedback({ kind: "success", message: `Deleted "${article.title}".` });
        if (editing?.dbId === article.dbId) setEditing(null);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      {feedback && <StatusBanner kind={feedback.kind} message={feedback.message} />}

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-hairline pb-4">
        <div className="flex flex-wrap gap-2">
          {["All", ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`border px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] ${
                filterCat === cat
                  ? "border-brand-maroon bg-brand-maroon text-text-inverse"
                  : "border-border-hairline bg-surface-white text-text-primary hover:border-brand-maroon"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 border border-brand-maroon bg-brand-maroon px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse hover:bg-brand-maroon-dark"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Announcement
        </button>
      </div>

      {editing && (
        <div className="space-y-5 border border-brand-blue bg-surface-white p-6">
          <div className="flex items-center justify-between border-b border-border-hairline pb-3">
            <h2 className="font-serif text-[22px] font-semibold text-text-primary">
              {editing.dbId ? "Edit Announcement" : "Create New Announcement"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="border border-border-hairline px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.06em] text-text-secondary hover:border-brand-maroon"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <FormField label="Headline Title" required>
              <input
                type="text"
                value={editing.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="URL Slug" hint="Lowercase letters, numbers, and hyphens only" required>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setEditing({ ...editing, slug: e.target.value });
                }}
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="Category" required>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    category: e.target.value as NewsArticleRecord["category"],
                  })
                }
                className={INPUT_CLASS}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Published Date Label" required>
              <input
                type="text"
                value={editing.publishedLabel}
                onChange={(e) => setEditing({ ...editing, publishedLabel: e.target.value })}
                placeholder="November 30, 2026"
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="Sort Order" hint="Lower numbers appear first on homepage">
              <input
                type="number"
                value={editing.sortOrder}
                onChange={(e) =>
                  setEditing({ ...editing, sortOrder: Number(e.target.value) || 0 })
                }
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="Official Facebook Post URL (Optional)">
              <input
                type="url"
                value={editing.sourceUrl ?? ""}
                onChange={(e) => setEditing({ ...editing, sourceUrl: e.target.value })}
                placeholder="https://www.facebook.com/CollegeofStAdelineParanaque/..."
                className={INPUT_CLASS}
              />
            </FormField>
          </div>

          <FormField label="Summary (Shown on cards & search)" required>
            <textarea
              rows={2}
              value={editing.summary}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              className={INPUT_CLASS}
            />
          </FormField>

          <ImagePickerField
            label="Announcement Photo / Flyer"
            value={editing.image}
            onChange={(url) => setEditing({ ...editing, image: url })}
            hint="Upload JPEG, PNG, or WebP (max 5 MB) or select a bundled campus asset."
          />

          <div className="grid gap-4 md:grid-cols-2">
            <FormField label="Image Alt Description" required>
              <input
                type="text"
                value={editing.imageAlt}
                onChange={(e) => setEditing({ ...editing, imageAlt: e.target.value })}
                className={INPUT_CLASS}
              />
            </FormField>

            <div className="flex items-center gap-3 pt-6">
              <input
                id="news-image-contain"
                type="checkbox"
                checked={Boolean(editing.imageContain)}
                onChange={(e) => setEditing({ ...editing, imageContain: e.target.checked })}
                className="h-4 w-4 accent-brand-maroon"
              />
              <label htmlFor="news-image-contain" className="text-[14px] font-medium text-text-primary">
                Show full flyer without cropping (<code>object-contain</code>)
              </label>
            </div>
          </div>

          <div className="space-y-3 border-t border-border-hairline pt-4">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold uppercase tracking-[0.06em] text-text-primary">
                Article Body Paragraphs *
              </span>
              <button
                type="button"
                onClick={() =>
                  setEditing({ ...editing, paragraphs: [...editing.paragraphs, ""] })
                }
                className="inline-flex items-center gap-1 border border-brand-blue px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.06em] text-brand-blue hover:bg-brand-blue hover:text-text-inverse"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Paragraph
              </button>
            </div>

            {editing.paragraphs.map((para, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <textarea
                  rows={3}
                  value={para}
                  onChange={(e) => {
                    const next = [...editing.paragraphs];
                    next[idx] = e.target.value;
                    setEditing({ ...editing, paragraphs: next });
                  }}
                  className={INPUT_CLASS}
                />
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      const next = [...editing.paragraphs];
                      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                      setEditing({ ...editing, paragraphs: next });
                    }}
                    aria-label="Move paragraph up"
                    className="border border-border-hairline p-1.5 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === editing.paragraphs.length - 1}
                    onClick={() => {
                      const next = [...editing.paragraphs];
                      [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                      setEditing({ ...editing, paragraphs: next });
                    }}
                    aria-label="Move paragraph down"
                    className="border border-border-hairline p-1.5 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={editing.paragraphs.length <= 1}
                    onClick={() => {
                      setEditing({
                        ...editing,
                        paragraphs: editing.paragraphs.filter((_, i) => i !== idx),
                      });
                    }}
                    aria-label="Remove paragraph"
                    className="border border-border-hairline p-1.5 text-brand-maroon disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 border-t border-border-hairline pt-4">
            <button
              type="button"
              disabled={busy}
              onClick={() => handleSave("published")}
              className="border border-brand-maroon bg-brand-maroon px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-text-inverse hover:bg-brand-maroon-dark disabled:opacity-60"
            >
              {busy ? "Saving..." : "Save & Publish"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleSave("draft")}
              className="border border-brand-blue bg-surface-white px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand-blue hover:bg-brand-blue hover:text-text-inverse disabled:opacity-60"
            >
              Save as Draft
            </button>
          </div>
        </div>
      )}

      {/* Existing News Table / Cards */}
      {visibleArticles.length === 0 ? (
        <div className="border border-border-hairline bg-surface-white p-8 text-center text-[15px] text-text-secondary">
          No news posts in Supabase yet. Seed initial content from Overview or click{" "}
          <strong>New Announcement</strong>.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleArticles.map((article) => (
            <article
              key={`${article.dbId ?? article.slug}`}
              className="flex flex-col justify-between gap-4 border border-border-hairline bg-surface-white p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                <img
                  src={article.image}
                  alt={article.imageAlt}
                  className="h-16 w-24 shrink-0 border border-border-hairline object-cover"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="border border-border-hairline px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-brand-blue">
                      {article.category}
                    </span>
                    <span
                      className={`border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] ${
                        article.status === "published"
                          ? "border-[#166534] bg-[#F0FDF4] text-[#166534]"
                          : "border-border-hairline bg-surface-stone text-text-secondary"
                      }`}
                    >
                      {article.status}
                    </span>
                    <span className="text-[12px] text-text-secondary">
                      {article.publishedLabel}
                    </span>
                  </div>
                  <h3 className="mt-1 font-serif text-[18px] font-semibold text-text-primary">
                    {article.title}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-text-secondary">{article.summary}</p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => openEdit(article)}
                  className="border border-brand-maroon px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-brand-maroon hover:bg-brand-maroon hover:text-text-inverse"
                >
                  Edit
                </button>
                {article.dbId && (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggleStatus(article)}
                      className="border border-border-hairline px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-text-primary hover:border-brand-blue"
                    >
                      {article.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(article)}
                      aria-label={`Delete ${article.title}`}
                      className="border border-border-hairline p-2 text-brand-maroon hover:border-brand-maroon"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

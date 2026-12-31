"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { apiFetch, apiUpload } from "@/lib/api";
import type { Category, Paginated, Photo } from "@/lib/types";
import {
  Button,
  Card,
  Field,
  inputClass,
  Modal,
  Notice,
  PageHeader,
  Spinner,
  Toggle,
} from "@/components/admin/ui";

const MEDIUMS = ["Newspaper", "Exhibition", "Magazine", "Online", "Social Media", "Archive"];

interface PhotoForm {
  title: string;
  category: string;
  caption: string;
  story: string;
  location: string;
  year: string;
  publishedMedium: string;
  publication: string;
  credits: string;
  tags: string;
  status: "draft" | "processing" | "published";
  order: string;
  isFeatured: boolean;
  isPlaceholder: boolean;
  alt: string;
}

const emptyForm: PhotoForm = {
  title: "",
  category: "",
  caption: "",
  story: "",
  location: "",
  year: "",
  publishedMedium: "Archive",
  publication: "",
  credits: "",
  tags: "",
  status: "draft",
  order: "0",
  isFeatured: false,
  isPlaceholder: false,
  alt: "",
};

function toForm(photo: Photo): PhotoForm {
  return {
    title: photo.title,
    category: photo.category?.id ?? "",
    caption: photo.caption ?? "",
    story: photo.story ?? "",
    location: photo.location ?? "",
    year: photo.year ? String(photo.year) : "",
    publishedMedium: photo.publishedMedium || "Archive",
    publication: photo.publication ?? "",
    credits: photo.credits ?? "",
    tags: (photo.tags ?? []).join(", "),
    status: photo.status,
    order: String(photo.order ?? 0),
    isFeatured: Boolean(photo.isFeatured),
    isPlaceholder: Boolean(photo.isPlaceholder),
    alt: photo.image?.alt ?? "",
  };
}

export default function AdminPhotosPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [meta, setMeta] = useState<Paginated<Photo>["meta"] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const [batchOpen, setBatchOpen] = useState(false);
  const [batchCategory, setBatchCategory] = useState("");
  const [batchStatus, setBatchStatus] = useState<"draft" | "published">("draft");
  const [batchPlaceholder, setBatchPlaceholder] = useState(false);
  const [batchFiles, setBatchFiles] = useState<File[]>([]);
  const [batchBusy, setBatchBusy] = useState(false);
  const [batchResult, setBatchResult] = useState("");

  const [editing, setEditing] = useState<Photo | null>(null);
  const [form, setForm] = useState<PhotoForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [replacing, setReplacing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "24" });
      if (query) params.set("q", query);
      if (status) params.set("status", status);
      if (categoryId) params.set("category", categoryId);
      const result = await apiFetch<Paginated<Photo>>(`/admin/photos?${params}`);
      setPhotos(result.items);
      setMeta(result.meta);
    } catch (loadError) {
      setError((loadError as Error).message);
    } finally {
      setLoading(false);
    }
  }, [page, query, status, categoryId]);

  useEffect(() => {
    apiFetch<Category[]>("/admin/categories")
      .then((result) => {
        setCategories(result);
        setBatchCategory((current) => current || result[0]?.id || "");
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 4000);
  };

  async function toggleFeatured(photo: Photo) {
    setPhotos((current) =>
      current.map((item) =>
        item.id === photo.id ? { ...item, isFeatured: !item.isFeatured } : item,
      ),
    );
    try {
      await apiFetch(`/admin/photos/${photo.id}/featured`, {
        method: "PATCH",
        body: JSON.stringify({ isFeatured: !photo.isFeatured }),
      });
    } catch (toggleError) {
      setPhotos((current) =>
        current.map((item) =>
          item.id === photo.id ? { ...item, isFeatured: photo.isFeatured } : item,
        ),
      );
      setError((toggleError as Error).message);
    }
  }

  async function changeStatus(photo: Photo, nextStatus: string) {
    try {
      await apiFetch(`/admin/photos/${photo.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setPhotos((current) =>
        current.map((item) =>
          item.id === photo.id ? { ...item, status: nextStatus as Photo["status"] } : item,
        ),
      );
      flash("Status updated.");
    } catch (statusError) {
      setError((statusError as Error).message);
    }
  }

  async function remove(photo: Photo) {
    if (!window.confirm(`Delete “${photo.title}” and its image files? This cannot be undone.`)) {
      return;
    }
    try {
      await apiFetch(`/admin/photos/${photo.id}`, { method: "DELETE" });
      setPhotos((current) => current.filter((item) => item.id !== photo.id));
      flash("Photograph deleted.");
    } catch (removeError) {
      setError((removeError as Error).message);
    }
  }

  function openEdit(photo: Photo) {
    setEditing(photo);
    setForm(toForm(photo));
    setEditError("");
  }

  async function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setSaving(true);
    setEditError("");
    try {
      const payload = {
        title: form.title,
        category: form.category,
        caption: form.caption,
        story: form.story,
        location: form.location,
        year: form.year ? Number(form.year) : null,
        publishedMedium: form.publishedMedium,
        publication: form.publication,
        credits: form.credits,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        status: form.status,
        order: Number(form.order) || 0,
        isFeatured: form.isFeatured,
        isPlaceholder: form.isPlaceholder,
        alt: form.alt,
      };
      const updated = await apiFetch<Photo>(`/admin/photos/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setPhotos((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      setEditing(null);
      flash("Photograph saved.");
    } catch (saveError) {
      setEditError((saveError as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function replaceImage(file: File | null) {
    if (!file || !editing) return;
    setReplacing(true);
    setEditError("");
    try {
      const body = new FormData();
      body.append("image", file);
      const updated = await apiUpload<Photo>(`/admin/photos/${editing.id}/image`, body);
      setEditing(updated);
      setPhotos((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      flash("Image replaced and derivatives regenerated.");
    } catch (replaceError) {
      setEditError((replaceError as Error).message);
    } finally {
      setReplacing(false);
    }
  }

  async function submitBatch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!batchFiles.length) {
      setBatchResult("Choose at least one photograph.");
      return;
    }
    if (!batchCategory) {
      setBatchResult("Choose a gallery for this batch.");
      return;
    }
    setBatchBusy(true);
    setBatchResult("");
    try {
      const body = new FormData();
      batchFiles.forEach((file) => body.append("images", file));
      body.append("categoryId", batchCategory);
      body.append("status", batchStatus);
      body.append("isPlaceholder", String(batchPlaceholder));
      const result = await apiUpload<{
        created: number;
        slugs: string[];
        errors: { file: string; message: string }[];
      }>("/admin/photos/batch", body);
      setBatchResult(
        `${result.created} photograph(s) uploaded${
          result.errors.length ? `, ${result.errors.length} failed` : ""
        }. Open each record to add its caption and story.`,
      );
      setBatchFiles([]);
      setPage(1);
      await load();
    } catch (batchError) {
      setBatchResult((batchError as Error).message);
    } finally {
      setBatchBusy(false);
    }
  }

  const categoryOptions = useMemo(
    () => categories.map((category) => ({ id: category.id, name: category.name })),
    [categories],
  );

  return (
    <>
      <PageHeader
        eyebrow="Photographs"
        title="The image archive"
        description="Upload in batches, edit captions and stories, choose what is featured, and keep unpublished work out of the public site."
        actions={
          <>
            <Button variant="secondary" onClick={() => setBatchOpen(true)}>
              <UploadCloud className="h-3.5 w-3.5" /> Batch upload
            </Button>
            <Button
              onClick={() => {
                setEditing(null);
                setBatchOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Add photographs
            </Button>
          </>
        }
      />

      {notice ? <Notice kind="success">{notice}</Notice> : null}
      {error ? <Notice>{error}</Notice> : null}

      <div className="mb-5 flex flex-wrap items-end gap-3 border border-line bg-white p-4">
        <form
          className="flex flex-1 flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            load();
          }}
        >
          <label className="min-w-[12rem] flex-1">
            <span className="mb-1 block text-[0.6rem] uppercase tracking-[0.16em] text-muted">
              Search
            </span>
            <span className="relative block">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className={`${inputClass} pl-9`}
                placeholder="Title, story or tag"
              />
            </span>
          </label>
          <label>
            <span className="mb-1 block text-[0.6rem] uppercase tracking-[0.16em] text-muted">
              Gallery
            </span>
            <select
              value={categoryId}
              onChange={(event) => {
                setCategoryId(event.target.value);
                setPage(1);
              }}
              className={inputClass}
            >
              <option value="">All galleries</option>
              {categoryOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1 block text-[0.6rem] uppercase tracking-[0.16em] text-muted">
              Status
            </span>
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className={inputClass}
            >
              <option value="">Any</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="processing">Processing</option>
            </select>
          </label>
          <Button type="submit" variant="secondary">
            Filter
          </Button>
        </form>
        {meta ? (
          <p className="pb-2 text-[0.62rem] uppercase tracking-[0.16em] text-muted">
            {meta.total} records
          </p>
        ) : null}
      </div>

      {loading ? (
        <Spinner label="Loading photographs…" />
      ) : photos.length ? (
        <div className="grid gap-3">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="flex flex-col gap-4 border border-line bg-white p-3 sm:flex-row sm:items-center"
            >
              <div className="h-24 w-full shrink-0 overflow-hidden bg-cream sm:h-20 sm:w-28">
                {photo.image?.thumbUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={photo.image.thumbUrl}
                    alt={photo.image.alt || photo.title}
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-lg text-ink">{photo.title}</h2>
                  {photo.isPlaceholder ? (
                    <span className="bg-amber-50 px-1.5 py-0.5 text-[0.55rem] uppercase tracking-[0.12em] text-amber-700">
                      Placeholder
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 text-[0.66rem] uppercase tracking-[0.14em] text-muted">
                  {photo.category?.name ?? "Uncategorised"} · {photo.location || "No location"} ·{" "}
                  {photo.year ?? "—"}
                </p>
                <p className="mt-1 line-clamp-1 max-w-2xl text-xs text-muted">
                  {photo.caption || "No caption yet."}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleFeatured(photo)}
                  className={
                    "flex h-9 w-9 items-center justify-center border transition-colors " +
                    (photo.isFeatured
                      ? "border-bronze bg-bronze/10 text-bronze-deep"
                      : "border-line text-muted hover:text-ink")
                  }
                  title={photo.isFeatured ? "Remove from featured" : "Mark as featured"}
                  aria-label={photo.isFeatured ? "Remove from featured" : "Mark as featured"}
                >
                  <Star
                    className="h-4 w-4"
                    strokeWidth={1.5}
                    fill={photo.isFeatured ? "currentColor" : "none"}
                  />
                </button>
                <select
                  value={photo.status}
                  onChange={(event) => changeStatus(photo, event.target.value)}
                  className="h-9 border border-line bg-white px-2 text-[0.62rem] uppercase tracking-[0.12em] text-ink"
                >
                  <option value="draft">Draft</option>
                  <option value="processing">Processing</option>
                  <option value="published">Published</option>
                </select>
                <Button variant="secondary" onClick={() => openEdit(photo)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button variant="danger" onClick={() => remove(photo)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card>
          <p className="py-6 text-center text-sm text-muted">
            No photographs match these filters yet.
          </p>
        </Card>
      )}

      {meta && meta.pages > 1 ? (
        <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
          <Button
            variant="secondary"
            disabled={!meta.hasPrev}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Previous
          </Button>
          <span className="text-[0.62rem] uppercase tracking-[0.16em] text-muted">
            Page {meta.page} of {meta.pages}
          </span>
          <Button
            variant="secondary"
            disabled={!meta.hasNext}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}

      <Modal
        open={batchOpen}
        onClose={() => setBatchOpen(false)}
        title="Batch upload photographs"
        wide
      >
        <form onSubmit={submitBatch} className="space-y-5">
          {batchResult ? <Notice kind="info">{batchResult}</Notice> : null}
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Gallery *">
              <select
                required
                value={batchCategory}
                onChange={(event) => setBatchCategory(event.target.value)}
                className={inputClass}
              >
                <option value="">Choose a gallery</option>
                {categoryOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Publish as">
              <select
                value={batchStatus}
                onChange={(event) =>
                  setBatchStatus(event.target.value as "draft" | "published")
                }
                className={inputClass}
              >
                <option value="draft">Drafts</option>
                <option value="published">Published</option>
              </select>
            </Field>
            <div className="flex items-end pb-1">
              <Toggle
                checked={batchPlaceholder}
                onChange={setBatchPlaceholder}
                label="Demo placeholders"
              />
            </div>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-line bg-cream/40 px-6 py-10 text-center hover:border-bronze">
            <ImagePlus className="h-7 w-7 text-bronze" strokeWidth={1.5} />
            <span className="mt-3 text-sm text-ink">
              {batchFiles.length
                ? `${batchFiles.length} file(s) selected`
                : "Choose JPEG, PNG, WebP, TIFF or AVIF files"}
            </span>
            <span className="mt-1 text-xs text-muted">
              Up to 20 files · derivatives and thumbnails are generated automatically
            </span>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/tiff,image/avif"
              hidden
              onChange={(event) => setBatchFiles(Array.from(event.target.files ?? []))}
            />
          </label>

          {batchFiles.length ? (
            <ul className="max-h-32 space-y-1 overflow-y-auto text-xs text-muted">
              {batchFiles.map((file) => (
                <li key={file.name} className="flex justify-between gap-4">
                  <span className="truncate">{file.name}</span>
                  <span>{(file.size / 1024 / 1024).toFixed(1)} MB</span>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="flex justify-end gap-3 border-t border-line pt-4">
            <Button variant="ghost" onClick={() => setBatchOpen(false)}>
              Close
            </Button>
            <Button type="submit" disabled={batchBusy}>
              {batchBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <UploadCloud className="h-3.5 w-3.5" />
              )}
              {batchBusy ? "Processing images…" : "Upload batch"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit photograph"
        wide
      >
        {editing ? (
          <form onSubmit={saveEdit} className="space-y-5">
            {editError ? <Notice>{editError}</Notice> : null}

            <div className="flex flex-wrap items-start gap-4 border border-line bg-white p-3">
              <div className="h-28 w-40 shrink-0 overflow-hidden bg-cream">
                {editing.image?.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={editing.image.url}
                    alt={editing.image.alt || editing.title}
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div>
                <p className="text-[0.62rem] uppercase tracking-[0.16em] text-muted">
                  Replace image
                </p>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
                  Uploading a new file regenerates every derivative and keeps the
                  record, caption and story intact.
                </p>
                <label className="mt-3 inline-flex cursor-pointer items-center gap-2 border border-ink/20 px-3 py-2 text-[0.62rem] uppercase tracking-[0.16em] text-ink">
                  {replacing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="h-3.5 w-3.5" />
                  )}
                  {replacing ? "Uploading…" : "Choose file"}
                  <input
                    type="file"
                    hidden
                    accept="image/jpeg,image/png,image/webp,image/tiff,image/avif"
                    onChange={(event) => replaceImage(event.target.files?.[0] ?? null)}
                  />
                </label>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title *">
                <input
                  required
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Gallery *">
                <select
                  required
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                  className={inputClass}
                >
                  <option value="">Choose a gallery</option>
                  {categoryOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Caption">
              <textarea
                rows={2}
                value={form.caption}
                onChange={(event) => setForm({ ...form, caption: event.target.value })}
                className={inputClass}
              />
            </Field>

            <Field label="Story (HTML allowed)">
              <textarea
                rows={4}
                value={form.story}
                onChange={(event) => setForm({ ...form, story: event.target.value })}
                className={inputClass}
                placeholder="<p>Field notes, context and the story behind the frame.</p>"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Location">
                <input
                  value={form.location}
                  onChange={(event) => setForm({ ...form, location: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Year">
                <input
                  type="number"
                  min={1800}
                  max={2100}
                  value={form.year}
                  onChange={(event) => setForm({ ...form, year: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Order">
                <input
                  type="number"
                  value={form.order}
                  onChange={(event) => setForm({ ...form, order: event.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Publication">
                <input
                  value={form.publication}
                  onChange={(event) => setForm({ ...form, publication: event.target.value })}
                  className={inputClass}
                  placeholder="Where it first appeared"
                />
              </Field>
              <Field label="First published in">
                <select
                  value={form.publishedMedium}
                  onChange={(event) =>
                    setForm({ ...form, publishedMedium: event.target.value })
                  }
                  className={inputClass}
                >
                  {MEDIUMS.map((medium) => (
                    <option key={medium} value={medium}>
                      {medium}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Credits">
                <input
                  value={form.credits}
                  onChange={(event) => setForm({ ...form, credits: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Alt text" hint="Describes the image for screen readers and search.">
                <input
                  value={form.alt}
                  onChange={(event) => setForm({ ...form, alt: event.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="Tags" hint="Comma separated.">
              <input
                value={form.tags}
                onChange={(event) => setForm({ ...form, tags: event.target.value })}
                className={inputClass}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Status">
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({ ...form, status: event.target.value as PhotoForm["status"] })
                  }
                  className={inputClass}
                >
                  <option value="draft">Draft</option>
                  <option value="processing">Processing</option>
                  <option value="published">Published</option>
                </select>
              </Field>
              <div className="flex flex-col justify-end gap-2 pb-1">
                <Toggle
                  checked={form.isFeatured}
                  onChange={(value) => setForm({ ...form, isFeatured: value })}
                  label="Feature on the home page"
                />
                <Toggle
                  checked={form.isPlaceholder}
                  onChange={(value) => setForm({ ...form, isPlaceholder: value })}
                  label="Demo placeholder"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-line pt-4">
              <Button variant="ghost" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                {saving ? "Saving…" : "Save photograph"}
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>
    </>
  );
}

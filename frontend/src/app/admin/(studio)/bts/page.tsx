"use client";

import { useEffect, useState } from "react";
import { Check, ImagePlus, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { BtsPost, MediaAsset } from "@/lib/types";
import {
  Button,
  Field,
  inputClass,
  Modal,
  Notice,
  PageHeader,
  Spinner,
  Toggle,
} from "@/components/admin/ui";
import { MediaPicker } from "@/components/admin/media-picker";
import { formatDate } from "@/lib/utils";

interface BtsForm {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  publishedAt: string;
  tags: string;
  published: boolean;
  isPlaceholder: boolean;
  coverUrl: string;
  coverAssetId: string;
  gallery: string[];
}

const empty: BtsForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  publishedAt: new Date().toISOString().slice(0, 10),
  tags: "",
  published: true,
  isPlaceholder: false,
  coverUrl: "",
  coverAssetId: "",
  gallery: [],
};

export default function AdminBtsPage() {
  const [posts, setPosts] = useState<BtsPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [form, setForm] = useState<BtsForm>(empty);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  async function load() {
    setLoading(true);
    try {
      setPosts(await apiFetch<BtsPost[]>("/admin/bts"));
    } catch (loadError) {
      setError((loadError as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function startCreate() {
    setEditingId(null);
    setForm(empty);
    setFormError("");
    setOpen(true);
  }

  async function startEdit(post: BtsPost) {
    setEditingId(post.id);
    setFormError("");
    setDetailLoading(true);
    setOpen(true);
    try {
      const full = await apiFetch<BtsPost>(`/admin/bts/${post.id}`);
      setForm({
        title: full.title,
        slug: full.slug,
        excerpt: full.excerpt,
        content: full.content ?? "",
        publishedAt: full.publishedAt
          ? new Date(full.publishedAt).toISOString().slice(0, 10)
          : "",
        tags: (full.tags ?? []).join(", "),
        published: full.published !== false,
        isPlaceholder: Boolean(full.isPlaceholder),
        coverUrl: full.cover?.url ?? "",
        coverAssetId: full.cover?.id ?? "",
        gallery: full.gallery ?? [],
      });
    } catch (detailError) {
      setFormError((detailError as Error).message);
    } finally {
      setDetailLoading(false);
    }
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const payload = {
        title: form.title,
        slug: form.slug || undefined,
        excerpt: form.excerpt,
        content: form.content,
        publishedAt: form.publishedAt
          ? new Date(form.publishedAt).toISOString()
          : new Date().toISOString(),
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        published: form.published,
        isPlaceholder: form.isPlaceholder,
        coverAssetId: form.coverAssetId || null,
        gallery: form.gallery,
      };
      if (editingId) {
        await apiFetch(`/admin/bts/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setNotice("Journal updated.");
      } else {
        await apiFetch("/admin/bts", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Journal created.");
      }
      setOpen(false);
      await load();
    } catch (saveError) {
      setFormError((saveError as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(post: BtsPost) {
    if (!window.confirm(`Delete “${post.title}”?`)) return;
    try {
      await apiFetch(`/admin/bts/${post.id}`, { method: "DELETE" });
      setPosts((current) => current.filter((item) => item.id !== post.id));
      setNotice("Journal deleted.");
    } catch (removeError) {
      setError((removeError as Error).message);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Behind the scenes"
        title="Field notes & journals"
        description="Working journals with rich text, a cover image and a small gallery from the contact sheet."
        actions={
          <Button onClick={startCreate}>
            <Plus className="h-3.5 w-3.5" /> New journal
          </Button>
        }
      />

      {notice ? <Notice kind="success">{notice}</Notice> : null}
      {error ? <Notice>{error}</Notice> : null}

      {loading ? (
        <Spinner label="Loading journals…" />
      ) : posts.length ? (
        <div className="grid gap-3">
          {posts.map((post) => (
            <div
              key={post.id}
              className="flex flex-col gap-4 border border-line bg-white p-3 sm:flex-row sm:items-center"
            >
              <div className="h-24 w-full shrink-0 overflow-hidden bg-cream sm:h-20 sm:w-28">
                {post.cover?.thumbUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={post.cover.thumbUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-lg text-ink">{post.title}</h2>
                  <span
                    className={
                      "px-1.5 py-0.5 text-[0.55rem] uppercase tracking-[0.12em] " +
                      (post.published
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-stone-100 text-stone-500")
                    }
                  >
                    {post.published ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="mt-0.5 text-[0.66rem] uppercase tracking-[0.14em] text-muted">
                  {formatDate(post.publishedAt)} · {post.readingTime} min read
                </p>
                <p className="mt-1 line-clamp-1 max-w-2xl text-xs text-muted">
                  {post.excerpt}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" onClick={() => startEdit(post)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button variant="danger" onClick={() => remove(post)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="border border-line bg-white py-10 text-center text-sm text-muted">
          No journals yet.
        </p>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? "Edit journal" : "New journal"}
        wide
      >
        {detailLoading ? (
          <Spinner label="Opening journal…" />
        ) : (
          <form onSubmit={save} className="space-y-5">
            {formError ? <Notice>{formError}</Notice> : null}

            <MediaPicker
              label="Cover image"
              kind="bts"
              value={form.coverUrl}
              onChange={(asset: MediaAsset | null) =>
                setForm({
                  ...form,
                  coverUrl: asset?.url ?? "",
                  coverAssetId: asset?.id ?? "",
                })
              }
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title *">
                <input
                  required
                  maxLength={200}
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Slug">
                <input
                  value={form.slug}
                  onChange={(event) => setForm({ ...form, slug: event.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="Excerpt" hint="One or two sentences shown in the journal list.">
              <textarea
                rows={2}
                maxLength={500}
                value={form.excerpt}
                onChange={(event) => setForm({ ...form, excerpt: event.target.value })}
                className={inputClass}
              />
            </Field>

            <Field label="Journal content" hint="Simple HTML: <p>, <h2>, <blockquote>, <em>.">
              <textarea
                rows={12}
                value={form.content}
                onChange={(event) => setForm({ ...form, content: event.target.value })}
                className={`${inputClass} font-mono text-xs leading-relaxed`}
              />
            </Field>

            <div>
              <span className="mb-1.5 block text-[0.62rem] uppercase tracking-[0.18em] text-muted">
                Contact-sheet gallery
              </span>
              {form.gallery.length ? (
                <div className="mb-3 flex flex-wrap gap-2">
                  {form.gallery.map((src) => (
                    <div
                      key={src}
                      className="relative h-20 w-24 overflow-hidden border border-line bg-cream"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            gallery: form.gallery.filter((item) => item !== src),
                          })
                        }
                        className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center bg-obsidian/80 text-paper"
                        aria-label="Remove image"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
              <MediaPicker
                label="Add an image to the gallery"
                kind="bts"
                value=""
                onChange={(asset: MediaAsset | null) => {
                  if (!asset?.url) return;
                  setForm((current) => ({
                    ...current,
                    gallery: current.gallery.includes(asset.url)
                      ? current.gallery
                      : [...current.gallery, asset.url],
                  }));
                }}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Published on">
                <input
                  type="date"
                  value={form.publishedAt}
                  onChange={(event) =>
                    setForm({ ...form, publishedAt: event.target.value })
                  }
                  className={inputClass}
                />
              </Field>
              <Field label="Tags" hint="Comma separated." className="sm:col-span-2">
                <input
                  value={form.tags}
                  onChange={(event) => setForm({ ...form, tags: event.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Toggle
                checked={form.published}
                onChange={(value) => setForm({ ...form, published: value })}
                label="Published"
              />
              <Toggle
                checked={form.isPlaceholder}
                onChange={(value) => setForm({ ...form, isPlaceholder: value })}
                label="Demo placeholder"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-line pt-4">
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                {saving ? "Saving…" : editingId ? "Save journal" : "Create journal"}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}

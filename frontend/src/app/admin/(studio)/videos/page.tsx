"use client";

import { useEffect, useState } from "react";
import { Check, Film, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { MediaAsset, Video } from "@/lib/types";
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

interface VideoForm {
  title: string;
  slug: string;
  category: string;
  provider: "youtube" | "vimeo" | "upload";
  url: string;
  description: string;
  duration: string;
  order: string;
  published: boolean;
  isPlaceholder: boolean;
  posterUrl: string;
  posterAssetId: string;
}

const empty: VideoForm = {
  title: "",
  slug: "",
  category: "Documentary Short",
  provider: "youtube",
  url: "",
  description: "",
  duration: "",
  order: "0",
  published: true,
  isPlaceholder: false,
  posterUrl: "",
  posterAssetId: "",
};

export default function AdminVideosPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<VideoForm>(empty);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  async function load() {
    setLoading(true);
    try {
      setVideos(await apiFetch<Video[]>("/admin/videos"));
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
    setForm({ ...empty, order: String(videos.length) });
    setFormError("");
    setOpen(true);
  }

  function startEdit(video: Video) {
    setEditingId(video.id);
    setForm({
      title: video.title,
      slug: video.slug,
      category: video.category,
      provider: video.provider,
      url: video.url,
      description: video.description,
      duration: video.duration,
      order: String(video.order),
      published: video.published,
      isPlaceholder: Boolean(video.isPlaceholder),
      posterUrl: video.poster?.url ?? "",
      posterAssetId: video.poster?.id ?? "",
    });
    setFormError("");
    setOpen(true);
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const payload = {
        title: form.title,
        slug: form.slug || undefined,
        category: form.category,
        provider: form.provider,
        url: form.url,
        description: form.description,
        duration: form.duration,
        order: Number(form.order) || 0,
        published: form.published,
        isPlaceholder: form.isPlaceholder,
        posterAssetId: form.posterAssetId || null,
      };
      if (editingId) {
        await apiFetch(`/admin/videos/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setNotice("Film updated.");
      } else {
        await apiFetch("/admin/videos", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Film added.");
      }
      setOpen(false);
      await load();
    } catch (saveError) {
      setFormError((saveError as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(video: Video) {
    if (!window.confirm(`Delete “${video.title}”?`)) return;
    try {
      await apiFetch(`/admin/videos/${video.id}`, { method: "DELETE" });
      setVideos((current) => current.filter((item) => item.id !== video.id));
      setNotice("Film deleted.");
    } catch (removeError) {
      setError((removeError as Error).message);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Video"
        title="Films & conversations"
        description="Embedded YouTube or Vimeo films, or an uploaded file served from the studio. Posters come from the media library."
        actions={
          <Button onClick={startCreate}>
            <Plus className="h-3.5 w-3.5" /> Add film
          </Button>
        }
      />

      {notice ? <Notice kind="success">{notice}</Notice> : null}
      {error ? <Notice>{error}</Notice> : null}

      {loading ? (
        <Spinner label="Loading films…" />
      ) : videos.length ? (
        <div className="grid gap-3">
          {videos.map((video) => (
            <div
              key={video.id}
              className="flex flex-col gap-4 border border-line bg-white p-3 sm:flex-row sm:items-center"
            >
              <div className="h-24 w-full shrink-0 overflow-hidden bg-obsidian sm:h-20 sm:w-32">
                {video.poster?.thumbUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={video.poster.thumbUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-paper/30">
                    <Film className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-lg text-ink">{video.title}</h2>
                  <span
                    className={
                      "px-1.5 py-0.5 text-[0.55rem] uppercase tracking-[0.12em] " +
                      (video.published
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-stone-100 text-stone-500")
                    }
                  >
                    {video.published ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="mt-0.5 text-[0.66rem] uppercase tracking-[0.14em] text-muted">
                  {video.category} · {video.provider} · {video.duration || "no duration"}
                </p>
                <p className="mt-1 truncate text-xs text-muted">{video.url}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" onClick={() => startEdit(video)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button variant="danger" onClick={() => remove(video)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="border border-line bg-white py-10 text-center text-sm text-muted">
          No films yet. Add the first one.
        </p>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? "Edit film" : "Add film"}
        wide
      >
        <form onSubmit={save} className="space-y-5">
          {formError ? <Notice>{formError}</Notice> : null}

          <MediaPicker
            label="Poster image"
            kind="video"
            value={form.posterUrl}
            onChange={(asset: MediaAsset | null) =>
              setForm({
                ...form,
                posterUrl: asset?.url ?? "",
                posterAssetId: asset?.id ?? "",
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
            <Field label="Slug" hint="Optional; generated from the title.">
              <input
                value={form.slug}
                onChange={(event) => setForm({ ...form, slug: event.target.value })}
                className={inputClass}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Category">
              <input
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
                className={inputClass}
                placeholder="Documentary Short"
              />
            </Field>
            <Field label="Provider">
              <select
                value={form.provider}
                onChange={(event) =>
                  setForm({
                    ...form,
                    provider: event.target.value as VideoForm["provider"],
                  })
                }
                className={inputClass}
              >
                <option value="youtube">YouTube</option>
                <option value="vimeo">Vimeo</option>
                <option value="upload">Uploaded file</option>
              </select>
            </Field>
            <Field label="Duration">
              <input
                value={form.duration}
                onChange={(event) => setForm({ ...form, duration: event.target.value })}
                className={inputClass}
                placeholder="06:42"
              />
            </Field>
          </div>

          <Field
            label={form.provider === "upload" ? "File path" : "Video URL *"}
            hint={
              form.provider === "upload"
                ? "Path under /uploads, e.g. /uploads/videos/film.mp4"
                : "Paste the full watch URL; the player embed is derived automatically."
            }
          >
            <input
              required
              value={form.url}
              onChange={(event) => setForm({ ...form, url: event.target.value })}
              className={inputClass}
              placeholder="https://www.youtube.com/watch?v=…"
            />
          </Field>

          <Field label="Description">
            <textarea
              rows={3}
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              className={inputClass}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Order">
              <input
                type="number"
                value={form.order}
                onChange={(event) => setForm({ ...form, order: event.target.value })}
                className={inputClass}
              />
            </Field>
            <div className="flex items-end pb-1">
              <Toggle
                checked={form.published}
                onChange={(value) => setForm({ ...form, published: value })}
                label="Published"
              />
            </div>
            <div className="flex items-end pb-1">
              <Toggle
                checked={form.isPlaceholder}
                onChange={(value) => setForm({ ...form, isPlaceholder: value })}
                label="Demo placeholder"
              />
            </div>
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
              {saving ? "Saving…" : editingId ? "Save film" : "Add film"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

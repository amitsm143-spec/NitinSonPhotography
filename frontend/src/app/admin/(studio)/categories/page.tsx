"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, FolderOpen, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Category, GalleryGroup, MediaAsset } from "@/lib/types";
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

interface CategoryForm {
  name: string;
  slug: string;
  description: string;
  editorialDescription: string;
  seoTitle: string;
  seoDescription: string;
  order: string;
  active: boolean;
  isPlaceholder: boolean;
  coverUrl: string;
  coverAssetId: string;
  groupId: string;
}

const empty: CategoryForm = {
  name: "",
  slug: "",
  description: "",
  editorialDescription: "",
  seoTitle: "",
  seoDescription: "",
  order: "0",
  active: true,
  isPlaceholder: false,
  coverUrl: "",
  coverAssetId: "",
  groupId: "",
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [groups, setGroups] = useState<GalleryGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CategoryForm>(empty);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [galleryList, groupList] = await Promise.all([
        apiFetch<Category[]>("/admin/categories"),
        apiFetch<GalleryGroup[]>("/admin/gallery-categories"),
      ]);
      setCategories(galleryList);
      setGroups(groupList);
    } catch (loadError) {
      setError((loadError as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function startCreate() {
    setEditingId(null);
    setForm({ ...empty, order: String(categories.length) });
    setFormError("");
    setOpen(true);
  }

  function startEdit(category: Category) {
    setEditingId(category.id);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      editorialDescription: category.editorialDescription ?? "",
      seoTitle: category.seoTitle ?? "",
      seoDescription: category.seoDescription ?? "",
      order: String(category.order ?? 0),
      active: category.active !== false,
      isPlaceholder: Boolean(category.isPlaceholder),
      coverUrl: category.cover?.url ?? "",
      coverAssetId: category.cover?.id ?? "",
      groupId: category.group?.id ?? "",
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
        name: form.name,
        slug: form.slug || undefined,
        description: form.description,
        editorialDescription: form.editorialDescription,
        seoTitle: form.seoTitle,
        seoDescription: form.seoDescription,
        order: Number(form.order) || 0,
        active: form.active,
        isPlaceholder: form.isPlaceholder,
        coverAssetId: form.coverAssetId || null,
        groupId: form.groupId || null,
      };
      if (editingId) {
        await apiFetch(`/admin/categories/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setNotice("Gallery updated.");
      } else {
        await apiFetch("/admin/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Gallery created.");
      }
      setOpen(false);
      await load();
    } catch (saveError) {
      setFormError((saveError as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(category: Category) {
    if (
      !window.confirm(
        `Delete “${category.name}”? Galleries with photographs cannot be deleted until the photographs are moved or removed.`,
      )
    ) {
      return;
    }
    try {
      await apiFetch(`/admin/categories/${category.id}`, { method: "DELETE" });
      setNotice("Gallery deleted.");
      await load();
    } catch (removeError) {
      setError((removeError as Error).message);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Galleries"
        title="Series & galleries"
        description="The public archive is organised into series. Each gallery has a cover, an editorial introduction and its own SEO title."
        actions={
          <Button onClick={startCreate}>
            <Plus className="h-3.5 w-3.5" /> New gallery
          </Button>
        }
      />

      {notice ? <Notice kind="success">{notice}</Notice> : null}
      {error ? <Notice>{error}</Notice> : null}

      {loading ? (
        <Spinner label="Loading galleries…" />
      ) : (
        <div className="grid gap-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex flex-col gap-4 border border-line bg-white p-3 sm:flex-row sm:items-center"
            >
              <div className="h-24 w-full shrink-0 overflow-hidden bg-cream sm:h-20 sm:w-28">
                {category.cover?.thumbUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={category.cover.thumbUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted/50">
                    <FolderOpen className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-lg text-ink">{category.name}</h2>
                  <span
                    className={
                      "px-1.5 py-0.5 text-[0.55rem] uppercase tracking-[0.12em] " +
                      (category.active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-stone-100 text-stone-500")
                    }
                  >
                    {category.active ? "Active" : "Hidden"}
                  </span>
                </div>
                <p className="mt-0.5 text-[0.66rem] uppercase tracking-[0.14em] text-muted">
                  /{category.slug} · order {category.order} · {category.photoCount}{" "}
                  photographs
                  {category.group ? ` · ${category.group.name}` : ""}
                </p>
                <p className="mt-1 line-clamp-1 max-w-2xl text-xs text-muted">
                  {category.description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" onClick={() => startEdit(category)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button variant="danger" onClick={() => remove(category)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
          {!categories.length ? (
            <p className="border border-line bg-white py-10 text-center text-sm text-muted">
              No galleries yet. Create the first series.
            </p>
          ) : null}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? "Edit gallery" : "New gallery"}
        wide
      >
        <form onSubmit={save} className="space-y-5">
          {formError ? <Notice>{formError}</Notice> : null}

          <MediaPicker
            label="Gallery cover"
            kind="cover"
            value={form.coverUrl}
            onChange={(asset) =>
              setForm({
                ...form,
                coverUrl: asset?.url ?? "",
                coverAssetId: asset?.id ?? "",
              })
            }
            hint="A representative photograph. Landscape images work best."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name *">
              <input
                required
                maxLength={120}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className={inputClass}
                placeholder="Social Causes & Human Rights"
              />
            </Field>
            <Field label="Slug" hint="Leave blank to generate from the name.">
              <input
                maxLength={120}
                value={form.slug}
                onChange={(event) => setForm({ ...form, slug: event.target.value })}
                className={inputClass}
                placeholder="social-causes"
              />
            </Field>
          </div>

          <Field label="Short description" hint="Shown in lists and under the gallery title.">
            <textarea
              rows={2}
              maxLength={400}
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              className={inputClass}
            />
          </Field>

          <Field label="Editorial introduction" hint="The longer text on the gallery page.">
            <textarea
              rows={4}
              value={form.editorialDescription}
              onChange={(event) =>
                setForm({ ...form, editorialDescription: event.target.value })
              }
              className={inputClass}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="SEO title">
              <input
                maxLength={200}
                value={form.seoTitle}
                onChange={(event) => setForm({ ...form, seoTitle: event.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="SEO description">
              <input
                maxLength={400}
                value={form.seoDescription}
                onChange={(event) =>
                  setForm({ ...form, seoDescription: event.target.value })
                }
                className={inputClass}
              />
            </Field>
          </div>

          <Field
            label="Gallery category"
            hint="Optional grouping used to organise the public galleries index."
          >
            <select
              value={form.groupId}
              onChange={(event) => setForm({ ...form, groupId: event.target.value })}
              className={inputClass}
            >
              <option value="">Uncategorised</option>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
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
                checked={form.active}
                onChange={(value) => setForm({ ...form, active: value })}
                label="Visible on the site"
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
              {saving ? "Saving…" : editingId ? "Save gallery" : "Create gallery"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

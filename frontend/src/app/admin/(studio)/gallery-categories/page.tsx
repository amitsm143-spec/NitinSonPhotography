"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, FolderTree, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { GalleryGroup } from "@/lib/types";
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

interface GroupForm {
  name: string;
  slug: string;
  description: string;
  order: string;
  active: boolean;
}

const empty: GroupForm = {
  name: "",
  slug: "",
  description: "",
  order: "0",
  active: true,
};

export default function AdminGalleryCategoriesPage() {
  const [groups, setGroups] = useState<GalleryGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<GroupForm>(empty);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setGroups(await apiFetch<GalleryGroup[]>("/admin/gallery-categories"));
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
    setForm({ ...empty, order: String(groups.length) });
    setFormError("");
    setOpen(true);
  }

  function startEdit(group: GalleryGroup) {
    setEditingId(group.id);
    setForm({
      name: group.name,
      slug: group.slug,
      description: group.description ?? "",
      order: String(group.order ?? 0),
      active: group.active !== false,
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
        order: Number(form.order) || 0,
        active: form.active,
      };
      if (editingId) {
        await apiFetch(`/admin/gallery-categories/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setNotice("Gallery category updated.");
      } else {
        await apiFetch("/admin/gallery-categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Gallery category created.");
      }
      setOpen(false);
      await load();
    } catch (saveError) {
      setFormError((saveError as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(group: GalleryGroup) {
    if (
      !window.confirm(
        `Delete “${group.name}”? Galleries in this category will become uncategorised — the galleries themselves are not deleted.`,
      )
    ) {
      return;
    }
    try {
      await apiFetch(`/admin/gallery-categories/${group.id}`, { method: "DELETE" });
      setNotice("Gallery category deleted.");
      await load();
    } catch (removeError) {
      setError((removeError as Error).message);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Gallery Categories"
        title="Organise the archive"
        description="Group galleries into broader categories such as Editorial, Documentary or Archive. Galleries are assigned to a category from the Galleries screen."
        actions={
          <Button onClick={startCreate}>
            <Plus className="h-3.5 w-3.5" /> New category
          </Button>
        }
      />

      {notice ? <Notice kind="success">{notice}</Notice> : null}
      {error ? <Notice>{error}</Notice> : null}

      {loading ? (
        <Spinner label="Loading gallery categories…" />
      ) : (
        <div className="grid gap-3">
          {groups.map((group) => (
            <div
              key={group.id}
              className="flex flex-col gap-4 border border-line bg-white p-4 sm:flex-row sm:items-center"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-cream text-muted">
                <FolderTree className="h-5 w-5" strokeWidth={1.5} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-lg text-ink">{group.name}</h2>
                  <span
                    className={
                      "px-1.5 py-0.5 text-[0.55rem] uppercase tracking-[0.12em] " +
                      (group.active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-stone-100 text-stone-500")
                    }
                  >
                    {group.active ? "Active" : "Hidden"}
                  </span>
                </div>
                <p className="mt-0.5 text-[0.66rem] uppercase tracking-[0.14em] text-muted">
                  /{group.slug} · order {group.order} · {group.galleryCount}{" "}
                  {group.galleryCount === 1 ? "gallery" : "galleries"}
                </p>
                <p className="mt-1 line-clamp-1 max-w-2xl text-xs text-muted">
                  {group.description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" onClick={() => startEdit(group)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button variant="danger" onClick={() => remove(group)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
          {!groups.length ? (
            <p className="border border-line bg-white py-10 text-center text-sm text-muted">
              No gallery categories yet. Create one, then assign galleries to it.
            </p>
          ) : null}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? "Edit gallery category" : "New gallery category"}
      >
        <form onSubmit={save} className="space-y-5">
          {formError ? <Notice>{formError}</Notice> : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name *">
              <input
                required
                maxLength={120}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className={inputClass}
                placeholder="Documentary"
              />
            </Field>
            <Field label="Slug" hint="Leave blank to generate from the name.">
              <input
                maxLength={120}
                value={form.slug}
                onChange={(event) => setForm({ ...form, slug: event.target.value })}
                className={inputClass}
                placeholder="documentary"
              />
            </Field>
          </div>

          <Field
            label="Description"
            hint="Optional. Shown in the admin list; useful for internal notes."
          >
            <textarea
              rows={3}
              maxLength={400}
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              className={inputClass}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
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
                label="Visible in the archive"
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
              {saving ? "Saving…" : editingId ? "Save category" : "Create category"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

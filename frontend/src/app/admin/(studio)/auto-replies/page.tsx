"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Pencil, Plus, Reply, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { AutoReply } from "@/lib/types";
import { INQUIRY_TYPES } from "@/lib/types";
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

interface ReplyForm {
  name: string;
  inquiryType: string;
  subject: string;
  bodyHtml: string;
  active: boolean;
}

const empty: ReplyForm = {
  name: "",
  inquiryType: "all",
  subject: "",
  bodyHtml:
    "<p>Dear {{clientName}},</p><p>Thank you for your message about {{inquiryType}}.</p><p>With warm regards,<br/>{{studioName}}</p>",
  active: true,
};

function idOf(reply: AutoReply) {
  return reply.id ?? reply._id ?? "";
}

export default function AdminAutoRepliesPage() {
  const [replies, setReplies] = useState<AutoReply[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AutoReply | null>(null);
  const [form, setForm] = useState<ReplyForm>(empty);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const result = await apiFetch<AutoReply[]>("/admin/auto-replies");
      setReplies(result);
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
    setEditing(null);
    setForm(empty);
    setFormError("");
    setOpen(true);
  }

  function startEdit(reply: AutoReply) {
    setEditing(reply);
    setForm({
      name: reply.name,
      inquiryType: reply.inquiryType ?? "all",
      subject: reply.subject,
      bodyHtml: reply.bodyHtml,
      active: reply.active !== false,
    });
    setFormError("");
    setOpen(true);
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await apiFetch(`/admin/auto-replies/${idOf(editing)}`, {
          method: "PATCH",
          body: JSON.stringify(form),
        });
        setNotice("Template updated.");
      } else {
        await apiFetch("/admin/auto-replies", {
          method: "POST",
          body: JSON.stringify(form),
        });
        setNotice("Template created.");
      }
      setOpen(false);
      await load();
    } catch (saveError) {
      setFormError((saveError as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(reply: AutoReply) {
    if (!window.confirm(`Delete the template “${reply.name}”?`)) return;
    try {
      await apiFetch(`/admin/auto-replies/${idOf(reply)}`, { method: "DELETE" });
      setReplies((current) => current.filter((item) => idOf(item) !== idOf(reply)));
      setNotice("Template deleted.");
    } catch (removeError) {
      setError((removeError as Error).message);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Auto-replies"
        title="Email templates"
        description="Acknowledgment emails sent automatically after the contact form. A type-specific template wins over the general one."
        actions={
          <Button onClick={startCreate}>
            <Plus className="h-3.5 w-3.5" /> New template
          </Button>
        }
      />

      {notice ? <Notice kind="success">{notice}</Notice> : null}
      {error ? <Notice>{error}</Notice> : null}

      <div className="mb-6 border border-line bg-cream/40 p-4 text-xs leading-relaxed text-muted">
        Variables: <code className="text-ink">{"{{clientName}}"}</code>,{" "}
        <code className="text-ink">{"{{inquiryType}}"}</code>,{" "}
        <code className="text-ink">{"{{date}}"}</code>,{" "}
        <code className="text-ink">{"{{studioName}}"}</code>,{" "}
        <code className="text-ink">{"{{message}}"}</code>. SMTP must be configured in
        Settings for delivery; otherwise the send is logged and marked as skipped.
      </div>

      {loading ? (
        <Spinner label="Loading templates…" />
      ) : replies.length ? (
        <div className="grid gap-3">
          {replies.map((reply) => (
            <div
              key={idOf(reply)}
              className="flex flex-col gap-4 border border-line bg-white p-4 sm:flex-row sm:items-center"
            >
              <Reply className="hidden h-5 w-5 shrink-0 text-bronze sm:block" strokeWidth={1.5} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-lg text-ink">{reply.name}</h2>
                  <span
                    className={
                      "px-1.5 py-0.5 text-[0.55rem] uppercase tracking-[0.12em] " +
                      (reply.active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-stone-100 text-stone-500")
                    }
                  >
                    {reply.active ? "Active" : "Inactive"}
                  </span>
                  <span className="text-[0.58rem] uppercase tracking-[0.12em] text-muted">
                    {reply.inquiryType === "all" ? "All enquiries" : reply.inquiryType}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink/75">{reply.subject}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" onClick={() => startEdit(reply)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button variant="danger" onClick={() => remove(reply)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="border border-line bg-white py-10 text-center text-sm text-muted">
          No templates yet. Create the general acknowledgment first.
        </p>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit template" : "New template"}
        wide
      >
        <form onSubmit={save} className="space-y-5">
          {formError ? <Notice>{formError}</Notice> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Template name *">
              <input
                required
                maxLength={120}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Applies to">
              <select
                value={form.inquiryType}
                onChange={(event) => setForm({ ...form, inquiryType: event.target.value })}
                className={inputClass}
              >
                <option value="all">All enquiries</option>
                {INQUIRY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Subject *">
            <input
              required
              maxLength={240}
              value={form.subject}
              onChange={(event) => setForm({ ...form, subject: event.target.value })}
              className={inputClass}
            />
          </Field>

          <Field label="Body (HTML) *">
            <textarea
              required
              rows={12}
              value={form.bodyHtml}
              onChange={(event) => setForm({ ...form, bodyHtml: event.target.value })}
              className={`${inputClass} font-mono text-xs leading-relaxed`}
            />
          </Field>

          <Toggle
            checked={form.active}
            onChange={(value) => setForm({ ...form, active: value })}
            label="Active"
          />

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
              {saving ? "Saving…" : editing ? "Save template" : "Create template"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

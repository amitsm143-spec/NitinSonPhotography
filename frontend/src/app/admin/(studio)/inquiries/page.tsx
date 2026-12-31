"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Download,
  Loader2,
  Mail,
  Search,
  Trash2,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Inquiry, Paginated } from "@/lib/types";
import { INQUIRY_STATUSES } from "@/lib/types";
import {
  Button,
  Field,
  inputClass,
  Modal,
  Notice,
  PageHeader,
  Spinner,
} from "@/components/admin/ui";
import { formatDate } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  new: "bg-bronze/10 text-bronze-deep",
  in_discussion: "bg-blue-50 text-blue-700",
  confirmed: "bg-emerald-50 text-emerald-700",
  archived: "bg-stone-100 text-stone-500",
};

type InquiryPage = Paginated<Inquiry> & { counts: Record<string, number> };

export default function AdminInquiriesPage() {
  const [data, setData] = useState<InquiryPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<Inquiry | null>(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "25" });
      if (status) params.set("status", status);
      if (query) params.set("q", query);
      setData(await apiFetch<InquiryPage>(`/admin/inquiries?${params}`));
    } catch (loadError) {
      setError((loadError as Error).message);
    } finally {
      setLoading(false);
    }
  }, [page, status, query]);

  useEffect(() => {
    load();
  }, [load]);

  function open(inquiry: Inquiry) {
    setActive(inquiry);
    setNotes(inquiry.adminNotes ?? "");
  }

  async function update(
    inquiry: Inquiry,
    payload: { status?: string; adminNotes?: string },
  ) {
    setSaving(true);
    setError("");
    try {
      const updated = await apiFetch<Inquiry>(`/admin/inquiries/${inquiry.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setData((current) =>
        current
          ? {
              ...current,
              items: current.items.map((item) =>
                item.id === updated.id ? updated : item,
              ),
            }
          : current,
      );
      if (active?.id === updated.id) setActive(updated);
      setNotice("Inquiry updated.");
      return updated;
    } catch (updateError) {
      setError((updateError as Error).message);
      throw updateError;
    } finally {
      setSaving(false);
    }
  }

  async function remove(inquiry: Inquiry) {
    if (!window.confirm(`Delete the inquiry from ${inquiry.name}?`)) return;
    try {
      await apiFetch(`/admin/inquiries/${inquiry.id}`, { method: "DELETE" });
      setData((current) =>
        current
          ? { ...current, items: current.items.filter((item) => item.id !== inquiry.id) }
          : current,
      );
      setActive(null);
      setNotice("Inquiry deleted.");
    } catch (removeError) {
      setError((removeError as Error).message);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Inquiries"
        title="The inbox"
        description="Every enquiry from the contact form, with its auto-reply status, internal notes and a CSV export for the studio records."
        actions={
          <a
            href="/api/admin/inquiries/export"
            className="inline-flex items-center gap-2 border border-ink/20 px-4 py-2.5 text-[0.64rem] uppercase tracking-[0.18em] text-ink hover:border-bronze hover:text-bronze-deep"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
        }
      />

      {notice ? <Notice kind="success">{notice}</Notice> : null}
      {error ? <Notice>{error}</Notice> : null}

      <div className="mb-5 flex flex-wrap items-center gap-2 border border-line bg-white p-3">
        {[{ value: "", label: "All" }, ...INQUIRY_STATUSES].map((option) => (
          <button
            key={option.value || "all"}
            type="button"
            onClick={() => {
              setStatus(option.value);
              setPage(1);
            }}
            className={
              "px-3 py-2 text-[0.62rem] uppercase tracking-[0.16em] transition-colors " +
              (status === option.value
                ? "bg-ink text-paper"
                : "text-muted hover:text-ink")
            }
          >
            {option.label}
            {data?.counts && option.value ? (
              <span className="ml-1.5 text-[0.58rem] opacity-60">
                {data.counts[option.value] ?? 0}
              </span>
            ) : null}
          </button>
        ))}
        <form
          className="ml-auto flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            load();
          }}
        >
          <span className="relative block">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name, email or message"
              className={`${inputClass} w-56 pl-9`}
            />
          </span>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>
      </div>

      {loading ? (
        <Spinner label="Opening the inbox…" />
      ) : data?.items.length ? (
        <div className="grid gap-3">
          {data.items.map((inquiry) => (
            <div
              key={inquiry.id}
              className="border border-line bg-white p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-lg text-ink">{inquiry.name}</h2>
                    <span
                      className={
                        "px-1.5 py-0.5 text-[0.55rem] uppercase tracking-[0.12em] " +
                        (statusStyles[inquiry.status] ?? "bg-stone-100 text-stone-600")
                      }
                    >
                      {inquiry.status.replace("_", " ")}
                    </span>
                    {inquiry.autoReplyStatus === "sent" ? (
                      <span className="text-[0.55rem] uppercase tracking-[0.12em] text-emerald-700">
                        Auto-reply sent
                      </span>
                    ) : inquiry.autoReplyStatus &&
                      inquiry.autoReplyStatus !== "not-sent" ? (
                      <span className="text-[0.55rem] uppercase tracking-[0.12em] text-amber-700">
                        {inquiry.autoReplyStatus.replace(/-/g, " ")}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[0.66rem] uppercase tracking-[0.14em] text-muted">
                    {inquiry.organization ? `${inquiry.organization} · ` : ""}
                    {inquiry.email} · {inquiry.type}
                    {inquiry.timeline ? ` · ${inquiry.timeline}` : ""}
                  </p>
                  <p className="mt-2 line-clamp-2 max-w-3xl text-sm leading-relaxed text-ink/75">
                    {inquiry.message}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-[0.6rem] uppercase tracking-[0.14em] text-muted">
                    {formatDate(inquiry.createdAt)}
                  </span>
                  <Button variant="secondary" onClick={() => open(inquiry)}>
                    <Mail className="h-3.5 w-3.5" /> Open
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="border border-line bg-white py-10 text-center text-sm text-muted">
          No inquiries match this view yet.
        </p>
      )}

      {data && data.meta.pages > 1 ? (
        <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
          <Button
            variant="secondary"
            disabled={!data.meta.hasPrev}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Previous
          </Button>
          <span className="text-[0.62rem] uppercase tracking-[0.16em] text-muted">
            Page {data.meta.page} of {data.meta.pages}
          </span>
          <Button
            variant="secondary"
            disabled={!data.meta.hasNext}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}

      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title="Inquiry"
        wide
      >
        {active ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
              <div>
                <h3 className="font-serif text-2xl text-ink">{active.name}</h3>
                <p className="mt-1 text-sm text-muted">
                  {active.organization ? `${active.organization} · ` : ""}
                  <a href={`mailto:${active.email}`} className="underline">
                    {active.email}
                  </a>
                  {active.phone ? ` · ${active.phone}` : ""}
                </p>
                <p className="mt-1 text-[0.62rem] uppercase tracking-[0.16em] text-muted">
                  {active.type} · {formatDate(active.createdAt)}
                  {active.timeline ? ` · ${active.timeline}` : ""}
                </p>
              </div>
              <div className="flex gap-2">
                <a
                  href={`mailto:${active.email}?subject=${encodeURIComponent(
                    `Re: your enquiry — Nitin Sonawane Photography`,
                  )}`}
                  className="inline-flex items-center gap-2 bg-ink px-4 py-2.5 text-[0.62rem] uppercase tracking-[0.16em] text-paper hover:bg-bronze"
                >
                  <Mail className="h-3.5 w-3.5" /> Reply
                </a>
                <Button variant="danger" onClick={() => remove(active)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="border-l-2 border-bronze bg-cream/40 p-4 text-sm leading-relaxed text-ink/80">
              {active.message}
            </div>

            {active.photoSlug ? (
              <p className="text-xs text-muted">
                Enquiry about photograph:{" "}
                <span className="text-ink">{active.photoSlug}</span>
              </p>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Status">
                <select
                  value={active.status}
                  onChange={(event) =>
                    update(active, { status: event.target.value })
                  }
                  className={inputClass}
                >
                  {INQUIRY_STATUSES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Auto-reply">
                <input
                  readOnly
                  value={active.autoReplyStatus || "not sent"}
                  className={`${inputClass} bg-cream/40`}
                />
              </Field>
            </div>

            <Field label="Internal notes">
              <textarea
                rows={5}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className={inputClass}
                placeholder="Only visible in the studio."
              />
            </Field>

            <div className="flex justify-end gap-3 border-t border-line pt-4">
              <Button variant="ghost" onClick={() => setActive(null)}>
                Close
              </Button>
              <Button
                onClick={async () => {
                  await update(active, { adminNotes: notes });
                }}
                disabled={saving}
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                Save notes
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}

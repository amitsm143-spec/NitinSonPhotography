"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { INQUIRY_TYPES } from "@/lib/types";
import { whatsappHref } from "@/lib/utils";

interface ContactFormProps {
  defaultType?: string;
  photoSlug?: string;
  whatsapp?: string;
  whatsappEnabled?: boolean;
  email?: string;
}

const fieldClass =
  "w-full border border-line bg-paper px-3.5 py-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-bronze";

export function ContactForm({
  defaultType,
  photoSlug,
  whatsapp,
  whatsappEnabled,
  email,
}: ContactFormProps) {
  const initialType = INQUIRY_TYPES.includes(defaultType as (typeof INQUIRY_TYPES)[number])
    ? defaultType!
    : "Editorial / Press Assignment";
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    organization: "",
    email: "",
    phone: "",
    type: initialType,
    timeline: "",
    message: "",
    website: "",
    consent: false,
  });

  const update = (key: keyof typeof form, value: string | boolean) =>
    setForm((current) => ({ ...current, [key]: value }));

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          source: `website:${typeof window !== "undefined" ? window.location.pathname : "contact"}`,
          photoSlug: photoSlug ?? "",
        }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const message = Array.isArray(body?.message)
          ? body.message.join(", ")
          : body?.message;
        throw new Error(message || "The message could not be sent. Please try again.");
      }
      setState("sent");
      setForm((current) => ({ ...current, message: "" }));
    } catch (submitError) {
      setError((submitError as Error).message);
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div className="border border-line bg-cream/60 p-8 lg:p-10">
        <CheckCircle2 className="h-7 w-7 text-bronze" strokeWidth={1.5} />
        <h2 className="mt-5 font-serif text-3xl text-ink">Thank you — it has arrived.</h2>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink/75">
          Your enquiry is now with the studio. A confirmation has been sent to your
          inbox when the mail server is configured; replies usually take two working
          days.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {whatsapp && whatsappEnabled ? (
            <a
              href={whatsappHref(
                whatsapp,
                "Hello, I have just sent an enquiry through the website.",
              )}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-[0.66rem] uppercase tracking-[0.2em] text-paper transition-colors hover:bg-bronze"
            >
              Continue on WhatsApp
            </a>
          ) : null}
          <button
            type="button"
            onClick={() => setState("idle")}
            className="inline-flex items-center gap-2 border border-ink/20 px-5 py-3 text-[0.66rem] uppercase tracking-[0.2em] text-ink"
          >
            Send another
          </button>
        </div>
        {email ? (
          <p className="mt-6 text-xs text-muted">
            Prefer email? Write directly to{" "}
            <a href={`mailto:${email}`} className="underline">
              {email}
            </a>
            .
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      {photoSlug ? (
        <p className="sm:col-span-2 border border-line bg-cream/50 px-4 py-3 text-xs text-muted">
          Enquiry about photograph: <span className="text-ink">{photoSlug}</span>
        </p>
      ) : null}

      <label className="block">
        <span className="eyebrow">Name *</span>
        <input
          required
          minLength={2}
          maxLength={120}
          value={form.name}
          onChange={(event) => update("name", event.target.value)}
          className={`mt-2 ${fieldClass}`}
          placeholder="Your full name"
          autoComplete="name"
        />
      </label>

      <label className="block">
        <span className="eyebrow">Organisation</span>
        <input
          maxLength={160}
          value={form.organization}
          onChange={(event) => update("organization", event.target.value)}
          className={`mt-2 ${fieldClass}`}
          placeholder="Publication, gallery or institution"
          autoComplete="organization"
        />
      </label>

      <label className="block">
        <span className="eyebrow">Email *</span>
        <input
          required
          type="email"
          maxLength={160}
          value={form.email}
          onChange={(event) => update("email", event.target.value)}
          className={`mt-2 ${fieldClass}`}
          placeholder="you@example.com"
          autoComplete="email"
        />
      </label>

      <label className="block">
        <span className="eyebrow">Phone</span>
        <input
          maxLength={40}
          value={form.phone}
          onChange={(event) => update("phone", event.target.value)}
          className={`mt-2 ${fieldClass}`}
          placeholder="+91"
          autoComplete="tel"
        />
      </label>

      <label className="block">
        <span className="eyebrow">Nature of enquiry</span>
        <select
          value={form.type}
          onChange={(event) => update("type", event.target.value)}
          className={`mt-2 ${fieldClass}`}
        >
          {INQUIRY_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="eyebrow">Timeline</span>
        <input
          maxLength={160}
          value={form.timeline}
          onChange={(event) => update("timeline", event.target.value)}
          className={`mt-2 ${fieldClass}`}
          placeholder="e.g. November 2026, or no rush"
        />
      </label>

      <label className="block sm:col-span-2">
        <span className="eyebrow">Message *</span>
        <textarea
          required
          minLength={10}
          maxLength={6000}
          rows={6}
          value={form.message}
          onChange={(event) => update("message", event.target.value)}
          className={`mt-2 resize-y ${fieldClass}`}
          placeholder="Tell the studio about the story, assignment, or photograph you are interested in."
        />
      </label>

      {/* Honeypot — hidden from people, attractive to bots. */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(event) => update("website", event.target.value)}
          />
        </label>
      </div>

      <label className="flex items-start gap-3 sm:col-span-2">
        <input
          type="checkbox"
          required
          checked={form.consent}
          onChange={(event) => update("consent", event.target.checked)}
          className="mt-1 h-4 w-4 accent-[#A16207]"
        />
        <span className="text-xs leading-relaxed text-muted">
          I agree that my details may be stored so the studio can respond to this
          enquiry. They will not be shared or used for marketing.
        </span>
      </label>

      {error ? (
        <p className="sm:col-span-2 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={state === "sending"}
          className="inline-flex items-center gap-2 bg-ink px-6 py-3.5 text-[0.68rem] uppercase tracking-[0.2em] text-paper transition-colors hover:bg-bronze disabled:cursor-not-allowed disabled:opacity-60"
        >
          {state === "sending" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" strokeWidth={1.5} />
          )}
          {state === "sending" ? "Sending…" : "Send enquiry"}
        </button>
        <p className="text-[0.68rem] text-muted">
          Usually answered within two working days.
        </p>
      </div>
    </form>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Bio, MediaAsset } from "@/lib/types";
import {
  Button,
  Card,
  Field,
  inputClass,
  Notice,
  PageHeader,
  Spinner,
  Toggle,
} from "@/components/admin/ui";
import { MediaPicker } from "@/components/admin/media-picker";

interface BioForm {
  headline: string;
  intro: string;
  narrative: string;
  quote: string;
  approach: string;
  socialCauses: string;
  timeline: string;
  exhibitions: string;
  press: string;
  awards: string;
  publishedWorks: string;
  isPlaceholder: boolean;
  portraitUrl: string;
  portraitAssetId: string;
}

const empty: BioForm = {
  headline: "",
  intro: "",
  narrative: "",
  quote: "",
  approach: "",
  socialCauses: "[]",
  timeline: "[]",
  exhibitions: "[]",
  press: "[]",
  awards: "[]",
  publishedWorks: "[]",
  isPlaceholder: false,
  portraitUrl: "",
  portraitAssetId: "",
};

const jsonFields = [
  {
    key: "socialCauses" as const,
    label: "Social causes / concerns",
    hint: 'Array of { "title": string, "description": string }',
  },
  {
    key: "timeline" as const,
    label: "Timeline",
    hint: 'Array of { "period": string, "title": string, "description": string }',
  },
  {
    key: "exhibitions" as const,
    label: "Exhibitions",
    hint: 'Array of { "year": number, "title": string, "venue": string, "location": string }',
  },
  {
    key: "press" as const,
    label: "Press",
    hint: 'Array of { "year": number, "outlet": string, "title": string }',
  },
  {
    key: "awards" as const,
    label: "Awards",
    hint: 'Array of { "year": number, "title": string, "organisation": string }',
  },
  {
    key: "publishedWorks" as const,
    label: "Published work",
    hint: 'Array of { "year": number, "title": string, "publisher": string }',
  },
];

export default function AdminBioPage() {
  const [form, setForm] = useState<BioForm>(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<Bio>("/admin/bio")
      .then((bio) => {
        setForm({
          headline: bio.headline ?? "",
          intro: bio.intro ?? "",
          narrative: bio.narrative ?? "",
          quote: bio.quote ?? "",
          approach: bio.approach ?? "",
          socialCauses: JSON.stringify(bio.socialCauses ?? [], null, 2),
          timeline: JSON.stringify(bio.timeline ?? [], null, 2),
          exhibitions: JSON.stringify(bio.exhibitions ?? [], null, 2),
          press: JSON.stringify(bio.press ?? [], null, 2),
          awards: JSON.stringify(bio.awards ?? [], null, 2),
          publishedWorks: JSON.stringify(bio.publishedWorks ?? [], null, 2),
          isPlaceholder: Boolean(bio.isPlaceholder),
          portraitUrl: bio.portrait?.url ?? "",
          portraitAssetId: bio.portrait?.id ?? "",
        });
      })
      .catch((loadError) => setError((loadError as Error).message))
      .finally(() => setLoading(false));
  }, []);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const parse = (value: string, label: string) => {
        try {
          const parsed = JSON.parse(value || "[]");
          if (!Array.isArray(parsed)) throw new Error("must be an array");
          return parsed;
        } catch (parseError) {
          throw new Error(`${label}: ${(parseError as Error).message}`);
        }
      };
      const payload = {
        headline: form.headline,
        intro: form.intro,
        narrative: form.narrative,
        quote: form.quote,
        approach: form.approach,
        socialCauses: parse(form.socialCauses, "Social causes"),
        timeline: parse(form.timeline, "Timeline"),
        exhibitions: parse(form.exhibitions, "Exhibitions"),
        press: parse(form.press, "Press"),
        awards: parse(form.awards, "Awards"),
        publishedWorks: parse(form.publishedWorks, "Published work"),
        isPlaceholder: form.isPlaceholder,
        portraitAssetId: form.portraitAssetId || null,
      };
      await apiFetch("/admin/bio", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setNotice("Biography saved. The public page will revalidate.");
    } catch (saveError) {
      setError((saveError as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner label="Loading biography…" />;

  return (
    <>
      <PageHeader
        eyebrow="Biography"
        title="The photographer"
        description="The long-form biography, its structured lists, and the portrait used across the public site."
      />

      {notice ? <Notice kind="success">{notice}</Notice> : null}
      {error ? <Notice>{error}</Notice> : null}

      <form onSubmit={save} className="space-y-6">
        <Card title="Portrait" description="Used on the home page, biography and SEO cards.">
          <MediaPicker
            label="Portrait image"
            kind="bio"
            value={form.portraitUrl}
            onChange={(asset: MediaAsset | null) =>
              setForm({
                ...form,
                portraitUrl: asset?.url ?? "",
                portraitAssetId: asset?.id ?? "",
              })
            }
          />
        </Card>

        <Card title="Introduction">
          <div className="space-y-4">
            <Field label="Headline">
              <input
                value={form.headline}
                onChange={(event) => setForm({ ...form, headline: event.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Intro / standfirst">
              <textarea
                rows={3}
                value={form.intro}
                onChange={(event) => setForm({ ...form, intro: event.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Narrative" hint="HTML allowed: <p>, <h2>, <blockquote>.">
              <textarea
                rows={10}
                value={form.narrative}
                onChange={(event) => setForm({ ...form, narrative: event.target.value })}
                className={`${inputClass} font-mono text-xs leading-relaxed`}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Pull quote">
                <textarea
                  rows={3}
                  value={form.quote}
                  onChange={(event) => setForm({ ...form, quote: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Approach" hint="HTML allowed.">
                <textarea
                  rows={3}
                  value={form.approach}
                  onChange={(event) => setForm({ ...form, approach: event.target.value })}
                  className={`${inputClass} font-mono text-xs`}
                />
              </Field>
            </div>
          </div>
        </Card>

        <Card
          title="Structured lists"
          description="JSON arrays. Keep the shapes shown in each hint; the public page renders them automatically."
        >
          <div className="grid gap-5 lg:grid-cols-2">
            {jsonFields.map((field) => (
              <Field key={field.key} label={field.label} hint={field.hint}>
                <textarea
                  rows={7}
                  value={form[field.key]}
                  onChange={(event) =>
                    setForm({ ...form, [field.key]: event.target.value })
                  }
                  className={`${inputClass} font-mono text-[0.7rem] leading-relaxed`}
                  spellCheck={false}
                />
              </Field>
            ))}
          </div>
        </Card>

        <Card title="Publication state">
          <Toggle
            checked={form.isPlaceholder}
            onChange={(value) => setForm({ ...form, isPlaceholder: value })}
            label="Demo placeholder biography"
          />
          <p className="mt-2 text-xs text-muted">
            Turn this off once the biography and press history have been verified.
          </p>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Check className="h-3.5 w-3.5" />
            )}
            {saving ? "Saving…" : "Save biography"}
          </Button>
        </div>
      </form>
    </>
  );
}

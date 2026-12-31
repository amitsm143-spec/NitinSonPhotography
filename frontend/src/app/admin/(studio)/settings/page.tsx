"use client";

import { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Loader2,
  Send,
  Trash2,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import type {
  AdminSettings,
  ImageAsset,
  MediaAsset,
  SliderSlide,
} from "@/lib/types";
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

function toImage(asset: MediaAsset): ImageAsset {
  return {
    id: asset.id,
    url: asset.url,
    thumbUrl: asset.thumbUrl,
    displayUrl: asset.variants.display ?? asset.url,
    fullUrl: asset.variants.full ?? asset.url,
    avifUrl: asset.variants.avif ?? "",
    socialUrl: asset.variants.social ?? "",
    width: asset.width,
    height: asset.height,
    aspect: asset.aspect,
    blurDataURL: asset.blurDataURL,
    dominantColor: "#1C1917",
    alt: asset.alt,
    credit: "",
    exif: {},
  };
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [password, setPassword] = useState("");
  const [clearPassword, setClearPassword] = useState(false);
  const [testTo, setTestTo] = useState("");
  const [slidePickerValue, setSlidePickerValue] = useState("");

  useEffect(() => {
    apiFetch<AdminSettings>("/admin/settings")
      .then((result) => {
        setSettings(result);
        setTestTo(result.smtp.fromEmail || result.contactEmail || "");
      })
      .catch((loadError) => setError((loadError as Error).message))
      .finally(() => setLoading(false));
  }, []);

  function update<K extends keyof AdminSettings>(key: K, value: AdminSettings[K]) {
    if (!settings) return;
    setSettings({ ...settings, [key]: value });
  }

  function setSlides(slides: SliderSlide[]) {
    if (!settings) return;
    setSettings({ ...settings, slider: slides });
  }

  function moveSlide(index: number, direction: -1 | 1) {
    if (!settings) return;
    const next = [...settings.slider];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setSlides(next);
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!settings) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const payload: Record<string, unknown> = {
        studioName: settings.studioName,
        tagline: settings.tagline,
        phone: settings.phone,
        whatsapp: settings.whatsapp,
        whatsappEnabled: settings.whatsappEnabled,
        city: settings.city,
        imageProtection: settings.imageProtection,
        logoAsset: settings.logo?.id ?? null,
        logoAlt: settings.logoAlt,
        slider: settings.slider.map((slide) => ({
          asset: slide.id,
          caption: slide.caption,
        })),
        socials: settings.socials,
        seoTitle: settings.seoTitle,
        seoDescription: settings.seoDescription,
        ogImage: settings.ogImage,
        smtp: {
          host: settings.smtp.host,
          port: Number(settings.smtp.port) || 587,
          secure: settings.smtp.secure,
          user: settings.smtp.user,
          fromEmail: settings.smtp.fromEmail,
          fromName: settings.smtp.fromName,
          ...(password ? { password } : {}),
          ...(clearPassword ? { clearPassword: true } : {}),
        },
      };
      if (settings.contactEmail) payload.contactEmail = settings.contactEmail;

      const result = await apiFetch<AdminSettings>("/admin/settings", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setSettings(result);
      setPassword("");
      setClearPassword(false);
      setNotice("Settings saved. Public pages will revalidate.");
    } catch (saveError) {
      setError((saveError as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function testSmtp() {
    setTesting(true);
    setError("");
    setNotice("");
    try {
      await apiFetch("/admin/settings/smtp/test", {
        method: "POST",
        body: JSON.stringify({ to: testTo }),
      });
      setNotice(`Test message sent to ${testTo || "the configured sender"}.`);
    } catch (testError) {
      setError((testError as Error).message);
    } finally {
      setTesting(false);
    }
  }

  if (loading) return <Spinner label="Loading settings…" />;
  if (!settings) return <Notice>{error || "Settings unavailable."}</Notice>;

  return (
    <>
      <PageHeader
        eyebrow="Settings"
        title="Studio & site"
        description="Contact details, social links, studio logo, home slider, image protection, SEO defaults and the SMTP account used for acknowledgments."
      />

      {notice ? <Notice kind="success">{notice}</Notice> : null}
      {error ? <Notice>{error}</Notice> : null}

      <form onSubmit={save} className="space-y-6">
        <Card title="Studio" description="Appears in the header, footer, emails and structured data.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Studio name">
              <input
                value={settings.studioName}
                onChange={(event) => update("studioName", event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Contact email">
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(event) => update("contactEmail", event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Tagline" className="sm:col-span-2">
              <textarea
                rows={2}
                value={settings.tagline}
                onChange={(event) => update("tagline", event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Phone">
              <input
                value={settings.phone}
                onChange={(event) => update("phone", event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="City / location">
              <input
                value={settings.city}
                onChange={(event) => update("city", event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="WhatsApp number" hint="Digits with country code, no spaces.">
              <input
                value={settings.whatsapp}
                onChange={(event) => update("whatsapp", event.target.value)}
                className={inputClass}
              />
            </Field>
            <div className="flex items-end pb-2">
              <Toggle
                checked={settings.whatsappEnabled}
                onChange={(value) => update("whatsappEnabled", value)}
                label="Show WhatsApp on the site"
              />
            </div>
          </div>
        </Card>

        <Card
          title="Branding"
          description="Upload the studio logo used in the public header, footer and browser icon."
        >
          <div className="grid gap-6 md:grid-cols-2">
            <MediaPicker
              label="Studio logo"
              kind="logo"
              value={settings.logo?.url}
              onChange={(asset) =>
                setSettings({
                  ...settings,
                  logo: asset ? toImage(asset) : null,
                })
              }
              hint="Use a PNG or WebP with a transparent background. The logo is scaled responsively on phones, tablets and desktop."
            />
            <div className="space-y-4">
              <Field
                label="Logo alt text"
                hint="Describes the logo for screen readers. Defaults to the studio name."
              >
                <input
                  value={settings.logoAlt}
                  onChange={(event) => update("logoAlt", event.target.value)}
                  className={inputClass}
                  placeholder={settings.studioName}
                />
              </Field>
              <div className="border border-line bg-white p-4">
                <p className="text-[0.62rem] uppercase tracking-[0.18em] text-muted">
                  Preview
                </p>
                <div className="mt-3 flex min-h-16 items-center bg-paper px-4 py-3">
                  {settings.logo?.url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={settings.logo.url}
                      alt={settings.logoAlt || settings.studioName}
                      className="h-9 w-auto max-w-[180px] object-contain sm:h-10 lg:h-11"
                    />
                  ) : (
                    <span className="font-serif text-xl text-ink">
                      {settings.studioName}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Social links">
          <div className="grid gap-4 sm:grid-cols-2">
            {(["instagram", "linkedin", "x", "facebook", "youtube"] as const).map((key) => (
              <Field key={key} label={key}>
                <input
                  value={settings.socials?.[key] ?? ""}
                  onChange={(event) =>
                    update("socials", {
                      ...(settings.socials ?? {}),
                      [key]: event.target.value,
                    })
                  }
                  className={inputClass}
                  placeholder={`https://${key}.com/…`}
                />
              </Field>
            ))}
          </div>
        </Card>

        <Card
          title="Home slider"
          description="The auto-playing hero slideshow on the home page. Leave empty to use featured photographs instead."
        >
          {settings.slider.length ? (
            <div className="space-y-3">
              {settings.slider.map((slide, index) => (
                <div
                  key={`${slide.id}-${index}`}
                  className="flex flex-col gap-3 border border-line bg-white p-3 sm:flex-row sm:items-center"
                >
                  <div className="h-20 w-full shrink-0 overflow-hidden bg-cream sm:h-16 sm:w-24">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slide.image.thumbUrl || slide.image.url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <input
                    value={slide.caption}
                    maxLength={200}
                    onChange={(event) =>
                      setSlides(
                        settings.slider.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, caption: event.target.value }
                            : item,
                        ),
                      )
                    }
                    className={inputClass}
                    placeholder="Optional caption (also used as the image alt text)"
                  />
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      onClick={() => moveSlide(index, -1)}
                      disabled={index === 0}
                      aria-label="Move slide up"
                    >
                      <ChevronUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => moveSlide(index, 1)}
                      disabled={index === settings.slider.length - 1}
                      aria-label="Move slide down"
                    >
                      <ChevronDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() =>
                        setSlides(
                          settings.slider.filter((_, itemIndex) => itemIndex !== index),
                        )
                      }
                      aria-label="Remove slide"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="border border-dashed border-line bg-white px-4 py-6 text-sm text-muted">
              No slides configured. The home page will use the latest featured
              photographs.
            </p>
          )}

          <div className="mt-5 border-t border-line pt-5">
            <MediaPicker
              label="Add a slide"
              kind="hero"
              value={slidePickerValue}
              onChange={(asset) => {
                setSlidePickerValue("");
                if (!asset) return;
                setSlides([
                  ...settings.slider,
                  { id: asset.id, caption: "", image: toImage(asset) },
                ]);
              }}
              hint="Choose an image from the library or upload a new one. Slides are shown in this order."
            />
          </div>
        </Card>

        <Card title="Protection & SEO">
          <div className="space-y-4">
            <Toggle
              checked={settings.imageProtection}
              onChange={(value) => update("imageProtection", value)}
              label="Disable right-click and drag on photographs"
            />
            <Field label="Default SEO title">
              <input
                value={settings.seoTitle}
                onChange={(event) => update("seoTitle", event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Default SEO description">
              <textarea
                rows={3}
                value={settings.seoDescription}
                onChange={(event) => update("seoDescription", event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field
              label="Default social image URL"
              hint="Optional absolute or /uploads path used for link previews."
            >
              <input
                value={settings.ogImage}
                onChange={(event) => update("ogImage", event.target.value)}
                className={inputClass}
              />
            </Field>
          </div>
        </Card>

        <Card
          title="Email / SMTP"
          description={
            settings.envSmtpAvailable
              ? "Environment SMTP is available as a fallback. Settings here take precedence when a host is set."
              : "No environment SMTP detected. Configure an account here to send auto-replies."
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="SMTP host">
              <input
                value={settings.smtp.host}
                onChange={(event) =>
                  update("smtp", { ...settings.smtp, host: event.target.value })
                }
                className={inputClass}
                placeholder="smtp.example.com"
              />
            </Field>
            <Field label="Port">
              <input
                type="number"
                value={settings.smtp.port}
                onChange={(event) =>
                  update("smtp", {
                    ...settings.smtp,
                    port: Number(event.target.value),
                  })
                }
                className={inputClass}
              />
            </Field>
            <Field label="Username">
              <input
                value={settings.smtp.user}
                onChange={(event) =>
                  update("smtp", { ...settings.smtp, user: event.target.value })
                }
                className={inputClass}
              />
            </Field>
            <Field
              label="Password"
              hint={
                settings.smtp.passwordSet
                  ? "A password is stored. Leave blank to keep it."
                  : "Stored encrypted; never returned by the API."
              }
            >
              <input
                type="password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setClearPassword(false);
                }}
                className={inputClass}
                placeholder={settings.smtp.passwordSet ? "••••••••" : "SMTP password"}
                autoComplete="new-password"
              />
            </Field>
            <Field label="From email">
              <input
                value={settings.smtp.fromEmail}
                onChange={(event) =>
                  update("smtp", { ...settings.smtp, fromEmail: event.target.value })
                }
                className={inputClass}
              />
            </Field>
            <Field label="From name">
              <input
                value={settings.smtp.fromName}
                onChange={(event) =>
                  update("smtp", { ...settings.smtp, fromName: event.target.value })
                }
                className={inputClass}
              />
            </Field>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-end">
            <Toggle
              checked={settings.smtp.secure}
              onChange={(value) => update("smtp", { ...settings.smtp, secure: value })}
              label="Use TLS (port 465)"
            />
            {settings.smtp.passwordSet ? (
              <Toggle
                checked={clearPassword}
                onChange={(value) => {
                  setClearPassword(value);
                  if (value) setPassword("");
                }}
                label="Remove stored password"
              />
            ) : null}
            <div className="sm:ml-auto flex flex-wrap items-end gap-2">
              <Field label="Send test to">
                <input
                  value={testTo}
                  onChange={(event) => setTestTo(event.target.value)}
                  className={`${inputClass} w-56`}
                  placeholder="you@example.com"
                />
              </Field>
              <Button variant="secondary" onClick={testSmtp} disabled={testing}>
                {testing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                {testing ? "Sending…" : "Test SMTP"}
              </Button>
            </div>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Check className="h-3.5 w-3.5" />
            )}
            {saving ? "Saving…" : "Save settings"}
          </Button>
        </div>
      </form>
    </>
  );
}

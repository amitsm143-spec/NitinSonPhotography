"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { apiFetch, apiUpload } from "@/lib/api";
import type { MediaAsset } from "@/lib/types";
import { Button, Modal, Notice } from "@/components/admin/ui";

interface MediaPickerProps {
  label: string;
  value?: string | null;
  onChange: (asset: MediaAsset | null) => void;
  kind?: string;
  hint?: string;
}

export function MediaPicker({ label, value, onChange, kind = "media", hint }: MediaPickerProps) {
  const [open, setOpen] = useState(false);
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<MediaAsset | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiFetch<{
        items: MediaAsset[];
      }>(`/admin/media?limit=60${kind ? `&kind=${kind}` : ""}`);
      setAssets(result.items);
    } catch (loadError) {
      setError((loadError as Error).message);
    } finally {
      setLoading(false);
    }
  }, [kind]);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      Array.from(files).forEach((file) => form.append("files", file));
      form.append("kind", kind);
      const result = await apiUpload<MediaAsset[]>("/admin/media/upload", form);
      setAssets((current) => [...result, ...current]);
      if (result[0]) {
        setSelected(result[0]);
      }
    } catch (uploadError) {
      setError((uploadError as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <span className="mb-1.5 block text-[0.62rem] uppercase tracking-[0.18em] text-muted">
        {label}
      </span>
      <div className="flex items-center gap-4 border border-line bg-white p-3">
        <div className="h-16 w-20 shrink-0 overflow-hidden bg-cream">
          {value ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted/50">
              <ImagePlus className="h-5 w-5" strokeWidth={1.5} />
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => setOpen(true)}>
            {value ? "Change image" : "Choose image"}
          </Button>
          {value ? (
            <Button
              variant="ghost"
              onClick={() => {
                onChange(null);
                setSelected(null);
              }}
            >
              Remove
            </Button>
          ) : null}
        </div>
      </div>
      {hint ? <p className="mt-1 text-[0.68rem] text-muted/80">{hint}</p> : null}

      <Modal open={open} onClose={() => setOpen(false)} title={label} wide>
        {error ? <Notice>{error}</Notice> : null}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">Choose from the media library or upload a new image.</p>
          <div className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/tiff,image/avif"
              multiple
              hidden
              onChange={(event) => upload(event.target.files)}
            />
            <Button onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              {uploading ? "Uploading…" : "Upload"}
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 py-10 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading library…
          </div>
        ) : assets.length ? (
          <div className="grid max-h-[50vh] grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
            {assets.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => setSelected(asset)}
                className={
                  "relative aspect-square overflow-hidden border-2 bg-cream " +
                  (selected?.id === asset.id ? "border-bronze" : "border-transparent")
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.thumbUrl || asset.url}
                  alt={asset.alt || ""}
                  className="h-full w-full object-cover"
                />
                {selected?.id === asset.id ? (
                  <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-bronze text-[0.55rem] text-white">
                    ✓
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        ) : (
          <p className="py-10 text-sm text-muted">No images in the library yet.</p>
        )}

        <div className="mt-5 flex items-center justify-end gap-3 border-t border-line pt-4">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            <X className="h-3.5 w-3.5" /> Cancel
          </Button>
          <Button
            onClick={() => {
              if (selected) onChange(selected);
              setOpen(false);
            }}
            disabled={!selected}
          >
            Use selected image
          </Button>
        </div>
      </Modal>
    </div>
  );
}

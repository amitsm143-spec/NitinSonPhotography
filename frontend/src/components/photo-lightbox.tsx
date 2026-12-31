"use client";

import { useCallback, useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import type { Photo } from "@/lib/types";
import { EditorialImage } from "@/components/editorial-image";

interface PhotoLightboxProps {
  photos: Photo[];
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export function PhotoLightbox({
  photos,
  index,
  onClose,
  onNavigate,
}: PhotoLightboxProps) {
  const open = index !== null;
  const photo = open ? photos[index] : null;

  const next = useCallback(() => {
    if (index === null || photos.length < 2) return;
    onNavigate((index + 1) % photos.length);
  }, [index, photos.length, onNavigate]);

  const prev = useCallback(() => {
    if (index === null || photos.length < 2) return;
    onNavigate((index - 1 + photos.length) % photos.length);
  }, [index, photos.length, onNavigate]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") prev();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose, next, prev]);

  return (
    <AnimatePresence>
      {open && photo ? (
        <motion.div
          className="fixed inset-0 z-[80] flex flex-col bg-obsidian text-paper lg:flex-row"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${photo.title} — photograph viewer`}
        >
          <div className="relative flex min-h-0 flex-1 items-center justify-center bg-black/60 p-4 lg:p-12">
            <div className="relative h-full max-h-[62vh] w-full lg:max-h-none">
              {photo.image ? (
                <motion.div
                  key={photo.id}
                  className="relative h-full w-full"
                  initial={{ opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <EditorialImage
                    asset={photo.image}
                    variant="full"
                    sizes="100vw"
                    className="object-contain"
                    priority
                  />
                </motion.div>
              ) : null}
            </div>

            <div className="absolute inset-x-4 top-4 flex items-center justify-between lg:inset-x-8 lg:top-8">
              <span className="text-[0.65rem] uppercase tracking-[0.24em] text-paper/60">
                {index !== null ? String(index + 1).padStart(2, "0") : "00"}
                <span className="mx-2 text-paper/30">/</span>
                {String(photos.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="flex h-11 w-11 items-center justify-center border border-paper/25 text-paper transition-colors hover:border-paper"
                aria-label="Close viewer"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            {photos.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={prev}
                  className="absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center border border-paper/25 text-paper transition-colors hover:border-paper lg:left-6 lg:flex"
                  aria-label="Previous photograph"
                >
                  <ArrowLeft className="h-5 w-5" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center border border-paper/25 text-paper transition-colors hover:border-paper lg:right-6 lg:flex"
                  aria-label="Next photograph"
                >
                  <ArrowRight className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </>
            ) : null}
          </div>

          <aside className="max-h-[38vh] w-full shrink-0 overflow-y-auto border-t border-white/10 p-6 lg:max-h-none lg:w-[26rem] lg:border-l lg:border-t-0 lg:p-10">
            <p className="text-[0.6rem] uppercase tracking-[0.26em] text-bronze">
              {photo.category?.name ?? "Archive"}
            </p>
            <h2 className="mt-4 font-serif text-3xl leading-tight text-paper">
              {photo.title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-paper/70">{photo.caption}</p>

            {photo.story ? (
              <div
                className="prose-editorial story-body mt-6 text-[0.95rem] leading-relaxed text-paper/75 [&_blockquote]:border-bronze [&_p]:text-paper/75"
                dangerouslySetInnerHTML={{ __html: photo.story }}
              />
            ) : null}

            <dl className="mt-8 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-white/10 pt-6 text-[0.72rem]">
              <div>
                <dt className="uppercase tracking-[0.18em] text-paper/40">Location</dt>
                <dd className="mt-1 text-paper/80">{photo.location || "—"}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.18em] text-paper/40">Year</dt>
                <dd className="mt-1 text-paper/80">{photo.year ?? "—"}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.18em] text-paper/40">First published</dt>
                <dd className="mt-1 text-paper/80">{photo.publication || "—"}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.18em] text-paper/40">Format</dt>
                <dd className="mt-1 text-paper/80">{photo.publishedMedium || "—"}</dd>
              </div>
              {photo.camera?.model ? (
                <div className="col-span-2">
                  <dt className="uppercase tracking-[0.18em] text-paper/40">Camera</dt>
                  <dd className="mt-1 text-paper/80">
                    {[photo.camera.make, photo.camera.model, photo.camera.lens]
                      .filter(Boolean)
                      .join(" · ")}
                  </dd>
                </div>
              ) : null}
            </dl>

            <div className="mt-8 flex flex-col gap-3">
              <Link
                href={`/contact?photo=${encodeURIComponent(photo.slug)}&type=${encodeURIComponent("Fine Art Print Purchase")}`}
                className="flex items-center justify-between border border-bronze bg-bronze px-4 py-3 text-[0.68rem] uppercase tracking-[0.2em] text-white transition-colors hover:bg-bronze-deep"
              >
                Enquire about this photograph
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              {photo.category?.slug ? (
                <Link
                  href={`/galleries/${photo.category.slug}/${photo.slug}`}
                  className="flex items-center justify-between border border-paper/25 px-4 py-3 text-[0.68rem] uppercase tracking-[0.2em] text-paper/80 transition-colors hover:border-paper hover:text-paper"
                >
                  Open full record
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              ) : null}
            </div>

            {photos.length > 1 ? (
              <div className="mt-6 flex items-center justify-between lg:hidden">
                <button
                  type="button"
                  onClick={prev}
                  className="flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.2em] text-paper/70"
                >
                  <ArrowLeft className="h-4 w-4" /> Previous
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.2em] text-paper/70"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : null}
          </aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

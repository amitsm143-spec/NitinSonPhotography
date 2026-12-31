"use client";

import { useState, useMemo, useCallback } from "react";
import { Maximize2, X } from "lucide-react";
import type { Photo, PhotoCategory } from "@/lib/types";
import { EditorialImage } from "@/components/editorial-image";
import { PhotoLightbox } from "@/components/photo-lightbox";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/reveal";

interface MasonryPhotoGridProps {
  photos: Photo[];
  categories?: PhotoCategory[];
  initialCategory?: string | null;
}

export function MasonryPhotoGrid({ photos, categories, initialCategory = null }: MasonryPhotoGridProps) {
  const [activeFilter, setActiveFilter] = useState<string | null>(initialCategory);
  const [active, setActive] = useState<number | null>(null);

  const filteredPhotos = useMemo(() => {
    if (!activeFilter) return photos;
    return photos.filter((photo) => photo.category?.slug === activeFilter);
  }, [photos, activeFilter]);

  const availableCategories = useMemo(() => {
    if (!categories) return [];
    const categorySlugs = new Set(photos.map((p) => p.category?.slug).filter(Boolean) as string[]);
    return categories.filter((c) => categorySlugs.has(c.slug));
  }, [photos, categories]);

  const handleFilterClick = useCallback((slug: string | null) => {
    setActiveFilter(slug);
    setActive(null);
  }, []);

  if (!filteredPhotos.length) {
    return (
      <div className="border border-line bg-cream/50 px-6 py-16 text-center">
        <p className="font-serif text-2xl text-ink">No photographs in this series.</p>
        <p className="mt-2 text-sm text-muted">Select another series or check back later.</p>
      </div>
    );
  }

  return (
    <>
      {/* Category Filter Bar */}
      {categories && categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-8" role="tablist" aria-label="Filter by series">
          <button
            type="button"
            role="tab"
            aria-selected={!activeFilter}
            onClick={() => handleFilterClick(null)}
            className={cn(
              "px-4 py-2 text-[0.65rem] uppercase tracking-[0.18em] rounded-full border transition-colors",
              !activeFilter
                ? "bg-ink text-paper border-ink"
                : "bg-transparent text-ink border-line hover:border-ink hover:bg-cream/50",
            )}
          >
            All photographs
          </button>
          {availableCategories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              role="tab"
              aria-selected={activeFilter === cat.slug}
              onClick={() => handleFilterClick(cat.slug)}
              className={cn(
                "px-4 py-2 text-[0.65rem] uppercase tracking-[0.18em] rounded-full border transition-colors",
                activeFilter === cat.slug
                  ? "bg-ink text-paper border-ink"
                  : "bg-transparent text-ink border-line hover:border-ink hover:bg-cream/50",
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Masonry Grid */}
      <div className="grid gap-x-5 gap-y-10 sm:gap-x-6 lg:gap-x-8 lg:gap-y-16 grid-cols-1 md:grid-cols-12">
        {filteredPhotos.map((photo, index) => {
          const asset = photo.image;
          const portrait = asset ? asset.aspect < 0.95 : false;
          const span = cn(
            portrait ? "md:col-span-5" : "md:col-span-7",
            index % 4 === 1 && !portrait ? "md:col-start-6" : "",
            index % 4 === 2 && portrait ? "md:col-start-2" : "",
            index % 4 === 3 ? "md:col-start-7" : "",
          );
          return (
            <Reveal key={photo.id} className={span} delay={Math.min(index * 0.04, 0.2)}>
              <button
                type="button"
                onClick={() => setActive(index)}
                className="group block w-full text-left"
                aria-label={`View ${photo.title}`}
              >
                <div
                  className="relative overflow-hidden bg-cream"
                  style={{ aspectRatio: asset ? String(asset.aspect) : "3 / 2" }}
                  data-protected-image
                >
                  <EditorialImage
                    asset={asset}
                    variant="display"
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    className="transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                  />
                  <span className="pointer-events-none absolute inset-0 bg-obsidian/0 transition-colors duration-500 group-hover:bg-obsidian/10" />
                  <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center border border-white/40 bg-obsidian/30 text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Maximize2 className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                  {photo.isPlaceholder ? (
                    <span className="absolute left-4 top-4 bg-paper/85 px-2 py-1 text-[0.55rem] uppercase tracking-[0.16em] text-ink/60">
                      Placeholder
                    </span>
                  ) : null}
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-[1.35rem] leading-snug text-ink">
                      {photo.title}
                    </h3>
                    <p className="mt-1 text-[0.72rem] uppercase tracking-[0.16em] text-muted">
                      {[photo.location, photo.year].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <span className="shrink-0 text-[0.62rem] uppercase tracking-[0.2em] text-bronze-deep">
                    View
                  </span>
                </div>
              </button>
            </Reveal>
          );
        })}
      </div>

      {/* Lightbox */}
      <PhotoLightbox
        photos={filteredPhotos}
        index={active}
        onClose={() => setActive(null)}
        onNavigate={setActive}
      />
    </>
  );
}
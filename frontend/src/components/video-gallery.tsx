"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Play, X } from "lucide-react";
import type { Video } from "@/lib/types";
import { EditorialImage } from "@/components/editorial-image";

function embedUrl(video: Video): string {
  if (video.provider === "upload") return video.filePath || video.url;
  const url = video.url || "";
  const youtube = url.match(/(?:youtu\.be\/|v=)([\w-]{6,})/);
  if (video.provider === "youtube" && youtube) {
    return `https://www.youtube-nocookie.com/embed/${youtube[1]}?autoplay=1&rel=0`;
  }
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (video.provider === "vimeo" && vimeo) {
    return `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1`;
  }
  return url;
}

export function VideoGallery({ videos }: { videos: Video[] }) {
  const [active, setActive] = useState<Video | null>(null);
  const categories = Array.from(new Set(videos.map((video) => video.category)));
  const [filter, setFilter] = useState<string>("All");
  const visible =
    filter === "All" ? videos : videos.filter((video) => video.category === filter);

  return (
    <>
      {categories.length > 1 ? (
        <div className="no-scrollbar mb-10 flex gap-2 overflow-x-auto border-b border-line pb-4">
          {["All", ...categories].map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setFilter(category)}
              className={
                "shrink-0 px-4 py-2 text-[0.64rem] uppercase tracking-[0.2em] transition-colors " +
                (filter === category
                  ? "bg-ink text-paper"
                  : "border border-line text-muted hover:border-ink/40 hover:text-ink")
              }
            >
              {category}
            </button>
          ))}
        </div>
      ) : null}

      <div className="grid gap-10 md:grid-cols-2 lg:gap-x-10 lg:gap-y-14">
        {visible.map((video, index) => (
          <button
            key={video.id}
            type="button"
            onClick={() => setActive(video)}
            className="group block text-left"
            aria-label={`Play ${video.title}`}
          >
            <div className="relative aspect-video overflow-hidden bg-obsidian">
              <EditorialImage
                asset={video.poster}
                variant="display"
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="opacity-90 transition-transform duration-[1200ms] group-hover:scale-[1.03]"
              />
              <span className="absolute inset-0 bg-obsidian/15 transition-colors group-hover:bg-obsidian/30" />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/50 bg-obsidian/25 text-white backdrop-blur-sm transition-transform duration-500 group-hover:scale-110">
                  <Play className="ml-0.5 h-5 w-5" strokeWidth={1.5} />
                </span>
              </span>
              {video.duration ? (
                <span className="absolute bottom-4 right-4 bg-obsidian/70 px-2 py-1 text-[0.6rem] tracking-[0.12em] text-paper/85">
                  {video.duration}
                </span>
              ) : null}
              <span className="absolute left-4 top-4 text-[0.58rem] uppercase tracking-[0.22em] text-paper/75">
                {video.category}
              </span>
            </div>
            <h2 className="mt-5 font-serif text-2xl leading-snug text-ink transition-colors group-hover:text-bronze-deep">
              {video.title}
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
              {video.description}
            </p>
            <span className="mt-3 inline-flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.2em] text-bronze-deep">
              Watch film {String(index + 1).padStart(2, "0")}
            </span>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {active ? (
          <motion.div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-obsidian/95 p-4 lg:p-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={active.title}
            onClick={() => setActive(null)}
          >
            <div
              className="relative w-full max-w-5xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-4 flex items-end justify-between gap-6">
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.22em] text-bronze">
                    {active.category}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl text-paper lg:text-3xl">
                    {active.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActive(null)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center border border-paper/30 text-paper hover:border-paper"
                  aria-label="Close video"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>
              <div className="relative aspect-video overflow-hidden bg-black">
                {active.provider === "upload" ? (
                  <video
                    src={embedUrl(active)}
                    controls
                    autoPlay
                    className="h-full w-full"
                    poster={active.poster?.url}
                  />
                ) : (
                  <iframe
                    src={embedUrl(active)}
                    title={active.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                )}
              </div>
              {active.description ? (
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-paper/70">
                  {active.description}
                </p>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

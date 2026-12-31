"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import type { SliderSlide, Video } from "@/lib/types";
import { EditorialImage } from "@/components/editorial-image";
import { cn } from "@/lib/utils";

const INTERVAL_MS = 6000;

interface HomeHeroSliderProps {
  slides: SliderSlide[];
  video?: Video | null;
}

export function HomeHeroSlider({ slides, video }: HomeHeroSliderProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const playVideo = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
      setVideoPlaying(true);
    }
  }, []);

  const pauseVideo = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.pause();
      setVideoPlaying(false);
    }
  }, []);

  const toggleVideoMute = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.muted = !videoMuted;
      setVideoMuted(!videoMuted);
    }
  }, [videoMuted]);

  useEffect(() => {
    if (video?.filePath && videoRef.current) {
      videoRef.current.src = video.filePath;
      videoRef.current.load();
    }
  }, [video?.filePath]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  useEffect(() => {
    if (active >= slides.length) setActive(0);
  }, [active, slides.length]);

  if (!slides.length && !video) {
    return <div className="h-full w-full bg-gradient-to-br from-obsidian via-ink to-[#2a231d]" />;
  }

  return (
    <div
      className="relative h-full w-full"
      role="group"
      aria-roledescription="carousel"
      aria-label="Featured photographs"
    >
      {/* Video Background Layer */}
      {video?.filePath && (
        <div className="absolute inset-0 z-0">
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover opacity-60"
            autoPlay
            muted
            loop
            playsInline
            onPlay={() => setVideoPlaying(true)}
            onPause={() => setVideoPlaying(false)}
            poster={video.poster?.url || undefined}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/45 to-obsidian/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-obsidian/60 via-transparent to-transparent" />
        </div>
      )}

      {/* Image Slides Layer */}
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          aria-hidden={index !== active}
          className={cn(
            "absolute inset-0 transition-opacity duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
            index === active ? "opacity-100" : "opacity-0",
          )}
        >
          <EditorialImage
            asset={slide.image}
            alt={slide.caption || slide.image.alt || "Featured photograph"}
            variant="full"
            sizes="100vw"
            priority={index === 0}
            quality={86}
            className={cn(
              "opacity-80",
              index === active
                ? "animate-[kenburns_24s_ease-in-out_infinite_alternate]"
                : "",
            )}
          />
          {/* Contextual Caption Overlay */}
          {slide.caption && index === active && (
            <div className="absolute bottom-8 left-8 right-8 lg:bottom-12 lg:left-12 lg:right-12 z-10">
              <p className="font-serif text-lg leading-relaxed text-paper max-w-2xl">
                {slide.caption}
              </p>
            </div>
          )}
        </div>
      ))}

      {/* Controls */}
      {slides.length > 1 || video ? (
        <div className="absolute right-4 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-2 lg:right-7">
          {slides.length > 1 && slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show slide ${index + 1}${slide.caption ? `: ${slide.caption}` : ""}`}
              aria-current={index === active}
              className={cn(
                "h-2 w-2 rounded-full border border-paper/70 transition-all",
                index === active
                  ? "scale-125 bg-paper"
                  : "bg-transparent hover:bg-paper/50",
              )}
            />
          ))}

          {video?.filePath && (
            <>
              <button
                type="button"
                onClick={videoPlaying ? pauseVideo : playVideo}
                aria-label={videoPlaying ? "Pause video background" : "Play video background"}
                className="mt-2 flex h-8 w-8 items-center justify-center rounded-full border border-paper/30 bg-obsidian/30 text-paper/80 backdrop-blur-sm transition-colors hover:text-paper"
              >
                {videoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={toggleVideoMute}
                aria-label={videoMuted ? "Unmute video" : "Mute video"}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-paper/30 bg-obsidian/30 text-paper/80 backdrop-blur-sm transition-colors hover:text-paper"
              >
                {videoMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>
            </>
          )}

          {slides.length > 1 && (
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              className="mt-2 flex h-8 w-8 items-center justify-center rounded-full border border-paper/30 bg-obsidian/30 text-paper/80 backdrop-blur-sm transition-colors hover:text-paper"
            >
              {paused ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}

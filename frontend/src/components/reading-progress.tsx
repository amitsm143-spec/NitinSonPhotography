"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface ReadingProgressProps {
  className?: string;
  selector?: string;
  offsetTop?: number;
  offsetBottom?: number;
  color?: string;
  height?: string;
}

export function ReadingProgress({
  className,
  selector = "article, main, section:has(article)",
  offsetTop = 0,
  offsetBottom = 0,
  color = "currentColor",
  height = "2px",
}: ReadingProgressProps) {
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updateProgress = () => {
      const element = document.querySelector(selector);
      if (!element) return;

      const rect = element.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      const start = rect.top + offsetTop;
      const end = rect.bottom - offsetBottom;

      if (start < viewportHeight && end > 0) {
        const scrollableHeight = end - start;
        const scrolled = viewportHeight - start;
        const progressValue = Math.max(0, Math.min(1, scrolled / scrollableHeight));
        setProgress(progressValue);
        setIsVisible(true);
      } else if (end <= 0) {
        setProgress(1);
        setIsVisible(true);
      } else {
        setProgress(0);
        setIsVisible(false);
      }
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [selector, offsetTop, offsetBottom]);

  if (!isVisible && progress === 0) return null;

  return (
    <div
      className={cn(
        "fixed top-0 left-0 z-50 w-full pointer-events-none transition-opacity duration-300",
        progress > 0 && progress < 1 ? "opacity-100" : "opacity-0",
        className
      )}
      aria-hidden="true"
      role="progressbar"
      aria-valuenow={Math.round(progress * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full bg-current transition-transform duration-[150ms] ease-out will-change-transform"
        style={{
          width: `${progress * 100}%`,
          height,
          backgroundColor: color,
          transformOrigin: "left center",
        }}
      />
    </div>
  );
}

export function GalleryReadingProgress({ className }: { className?: string }) {
  return (
    <ReadingProgress
      selector="section:has(.shell):not(:first-child), article"
      offsetTop={80}
      offsetBottom={100}
      color="rgb(180 140 90)"
      height="2px"
      className={cn("top-[64px] lg:top-[80px]", className)}
    />
  );
}
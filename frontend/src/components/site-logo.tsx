import Image from "next/image";
import type { ImageAsset } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SiteLogoProps {
  logo?: ImageAsset | null;
  studioName: string;
  alt?: string;
  className?: string;
  imageClassName?: string;
  sublabel?: string;
  priority?: boolean;
}

/**
 * Renders the uploaded studio logo with a responsive height clamp so it stays
 * legible on phones, tablets and desktop. Falls back to the wordmark.
 */
export function SiteLogo({
  logo,
  studioName,
  alt,
  className,
  imageClassName,
  sublabel = "Photography",
  priority = false,
}: SiteLogoProps) {
  if (logo?.url) {
    return (
      <span className={cn("inline-flex items-center", className)}>
        <Image
          src={logo.fullUrl || logo.url}
          alt={alt || logo.alt || `${studioName} logo`}
          width={logo.width || 480}
          height={logo.height || 120}
          sizes="(max-width: 1024px) 160px, 220px"
          priority={priority}
          className={cn(
            "h-8 w-auto max-w-[160px] object-contain sm:h-9 sm:max-w-[180px] lg:h-10 lg:max-w-[220px]",
            imageClassName,
          )}
        />
      </span>
    );
  }

  return (
    <span className={cn("inline-flex flex-col leading-none", className)}>
      <span className="font-serif text-[1.35rem] tracking-[0.01em] text-ink lg:text-[1.5rem]">
        {studioName}
      </span>
      <span className="mt-1 text-[0.58rem] uppercase tracking-[0.34em] text-muted">
        {sublabel}
      </span>
    </span>
  );
}

import Image from "next/image";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/lib/types";

interface EditorialImageProps {
  asset: ImageAsset | null | undefined;
  alt?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  variant?: "thumb" | "display" | "full";
  fill?: boolean;
  quality?: number;
}

export function EditorialImage({
  asset,
  alt,
  className,
  sizes = "(min-width: 1024px) 66vw, 100vw",
  priority = false,
  variant = "display",
  fill = true,
  quality = 82,
}: EditorialImageProps) {
  if (!asset?.url) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-cream text-muted",
          className,
        )}
        aria-hidden="true"
      >
        <span className="eyebrow">Image unavailable</span>
      </div>
    );
  }

  const src =
    variant === "thumb"
      ? asset.thumbUrl || asset.url
      : variant === "full"
        ? asset.fullUrl || asset.url
        : asset.displayUrl || asset.url;

  return (
    <Image
      src={src}
      alt={alt ?? asset.alt ?? ""}
      fill={fill}
      width={fill ? undefined : asset.width || 1600}
      height={fill ? undefined : asset.height || 1067}
      sizes={sizes}
      priority={priority}
      quality={quality}
      placeholder={asset.blurDataURL ? "blur" : "empty"}
      blurDataURL={asset.blurDataURL || undefined}
      className={cn("object-cover", className)}
      style={{ backgroundColor: asset.dominantColor || undefined }}
    />
  );
}

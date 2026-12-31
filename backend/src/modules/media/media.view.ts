/**
 * Normalises a populated MediaAsset document into the shape consumed by the
 * frontend. `originalPath` is intentionally never exposed.
 */
export function imageView(asset: any, preferred: "thumb" | "display" | "full" = "full") {
  if (!asset) return null;
  const plain = asset.toObject ? asset.toObject() : asset;
  const variants = plain.variants ?? {};
  const url = variants[preferred] ?? variants.full ?? variants.display ?? variants.thumb ?? "";
  return {
    id: String(plain._id ?? plain.id ?? ""),
    url,
    thumbUrl: variants.thumb ?? url,
    displayUrl: variants.display ?? url,
    fullUrl: variants.full ?? url,
    avifUrl: variants.avif ?? "",
    socialUrl: variants.social ?? "",
    width: plain.width ?? 0,
    height: plain.height ?? 0,
    aspect: plain.aspect ?? 1,
    blurDataURL: plain.blurDataURL ?? "",
    dominantColor: plain.dominantColor ?? "#1C1917",
    alt: plain.alt ?? "",
    credit: plain.credit ?? "",
    exif: plain.exif ?? {},
    isPlaceholder: Boolean(plain.isPlaceholder),
  };
}

export function imageUrl(asset: any, preferred: "thumb" | "display" | "full" = "full"): string {
  return imageView(asset, preferred)?.url ?? "";
}

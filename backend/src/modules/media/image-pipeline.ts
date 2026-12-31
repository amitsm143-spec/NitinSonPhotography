import { createHash } from "crypto";
import { createReadStream } from "fs";
import { copyFile, mkdir, readFile, rm, stat, unlink, writeFile } from "fs/promises";
import { extname, join } from "path";
import { randomUUID } from "crypto";
import exifr from "exifr";
import sharp from "sharp";
import type { PhotoExif } from "./schemas/media-asset.schema";

const ALLOWED = new Set(["jpeg", "png", "webp", "tiff", "avif"]);
const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/tiff": ".tiff",
  "image/avif": ".avif",
};

export interface ImagePipelineOptions {
  uploadRoot: string;
  kind?: string;
  alt?: string;
  credit?: string;
  isPlaceholder?: boolean;
  generateAvif?: boolean;
  id?: string;
  originalName?: string;
}

export interface ProcessedImage {
  id: string;
  filename: string;
  originalPath: string;
  mimeType: string;
  kind: string;
  width: number;
  height: number;
  aspect: number;
  bytes: number;
  variants: {
    thumb: string;
    display: string;
    full: string;
    social: string;
    avif?: string;
  };
  blurDataURL: string;
  dominantColor: string;
  alt: string;
  credit: string;
  exif: PhotoExif;
  isPlaceholder: boolean;
  checksum: string;
}

async function detectMime(filePath: string): Promise<string> {
  const handle = await readFile(filePath);
  const head = handle.subarray(0, 32);
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "image/jpeg";
  if (head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return "image/png";
  }
  const ascii = head.toString("ascii");
  if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP") return "image/webp";
  if (ascii.startsWith("II*\u0000") || ascii.startsWith("MM\u0000*")) return "image/tiff";
  if (ascii.includes("ftypavif") || ascii.includes("ftypheic") || ascii.includes("ftypmif1")) {
    return "image/avif";
  }
  throw new Error("Unsupported image type. Upload JPEG, PNG, WebP, TIFF or AVIF.");
}

function formatExif(raw: any): PhotoExif {
  if (!raw) return {};
  const exposure = typeof raw.ExposureTime === "number" ? raw.ExposureTime : undefined;
  const shutter = exposure
    ? exposure >= 1
      ? `${Number(exposure.toFixed(2))}s`
      : `1/${Math.round(1 / exposure)}s`
    : undefined;
  return {
    make: raw.Make?.toString().trim() || undefined,
    model: raw.Model?.toString().trim() || undefined,
    lens: raw.LensModel?.toString().trim() || undefined,
    iso: raw.ISO ? `ISO ${raw.ISO}` : undefined,
    shutter,
    aperture: raw.FNumber ? `f/${Number(raw.FNumber)}` : undefined,
    focalLength: raw.FocalLength ? `${Number(raw.FocalLength)}mm` : undefined,
    dateTaken: raw.DateTimeOriginal
      ? new Date(raw.DateTimeOriginal).toISOString()
      : undefined,
  };
}

function hexFromRgb(rgb: { r: number; g: number; b: number }): string {
  const part = (value: number) =>
    Math.round(value).toString(16).padStart(2, "0");
  return `#${part(rgb.r)}${part(rgb.g)}${part(rgb.b)}`.toUpperCase();
}

function hashFile(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = createHash("sha256");
    createReadStream(filePath)
      .on("data", (chunk) => hash.update(chunk))
      .on("end", () => resolve(hash.digest("hex")))
      .on("error", reject);
  });
}

/**
 * Shared, framework-free image pipeline used by both the API and the seed script.
 * Generates web-optimised derivatives, a blur placeholder and a social card.
 * The untouched original is archived outside the public directory.
 */
export async function processImage(
  inputPath: string,
  options: ImagePipelineOptions,
): Promise<ProcessedImage> {
  const uploadRoot = options.uploadRoot;
  const id = options.id ?? randomUUID();
  const mimeType = await detectMime(inputPath);
  const format = mimeType.replace("image/", "");
  if (!ALLOWED.has(format)) throw new Error("Unsupported image format");

  const meta = await sharp(inputPath).metadata();
  if (!meta.width || !meta.height) throw new Error("Could not read image dimensions");

  const swapped = [5, 6, 7, 8].includes(meta.orientation ?? 1);
  const width = swapped ? meta.height : meta.width;
  const height = swapped ? meta.width : meta.height;
  const aspect = Number((width / height).toFixed(4));

  const safeOriginalExt = EXT_BY_MIME[mimeType] ?? extname(inputPath) ?? ".jpg";
  const originalsDir = join(uploadRoot, "originals");
  const publicDir = join(uploadRoot, "public", "photos", id);
  await mkdir(originalsDir, { recursive: true });
  await mkdir(publicDir, { recursive: true });

  const originalPath = join("originals", `${id}${safeOriginalExt}`);
  await copyFile(inputPath, join(uploadRoot, originalPath));

  const sizes = [
    { name: "thumb", width: 480, quality: 78 },
    { name: "display", width: 1200, quality: 82 },
    { name: "full", width: 2000, quality: 84 },
  ] as const;

  const variants: ProcessedImage["variants"] = {
    thumb: "",
    display: "",
    full: "",
    social: "",
  };

  for (const size of sizes) {
    const filename = `${size.name}.webp`;
    await sharp(inputPath)
      .rotate()
      .resize({ width: size.width, height: size.width, fit: "inside", withoutEnlargement: true })
      .webp({ quality: size.quality, effort: 4 })
      .toFile(join(publicDir, filename));
    variants[size.name] = `/uploads/photos/${id}/${filename}`;
  }

  // 1200×630 social/OG card, centre-cropped
  await sharp(inputPath)
    .rotate()
    .resize({ width: 1200, height: 630, fit: "cover", position: "attention" })
    .jpeg({ quality: 82, progressive: true })
    .toFile(join(publicDir, "social.jpg"));
  variants.social = `/uploads/photos/${id}/social.jpg`;

  const generateAvif = options.generateAvif ?? true;
  if (generateAvif) {
    try {
      await sharp(inputPath)
        .rotate()
        .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
        .avif({ quality: 58, effort: 4 })
        .toFile(join(publicDir, "display.avif"));
      variants.avif = `/uploads/photos/${id}/display.avif`;
    } catch {
      // AVIF is an enhancement; WebP remains the guaranteed format.
    }
  }

  const lqip = await sharp(inputPath)
    .rotate()
    .resize(24, 24, { fit: "inside" })
    .webp({ quality: 40 })
    .toBuffer();
  const blurDataURL = `data:image/webp;base64,${lqip.toString("base64")}`;

  let dominantColor = "#1C1917";
  try {
    const stats = await sharp(inputPath).rotate().resize(64, 64, { fit: "inside" }).stats();
    if (stats.dominant) dominantColor = hexFromRgb(stats.dominant);
  } catch {
    // keep fallback
  }

  let exif: PhotoExif = {};
  try {
    // Passing a Buffer avoids exifr keeping an open FileHandle (Node 26 treats
    // a handle closed during garbage collection as a fatal error).
    const inputBuffer = await readFile(inputPath);
    const raw = await exifr.parse(inputBuffer, {
      pick: ["Make", "Model", "LensModel", "ISO", "ExposureTime", "FNumber", "FocalLength", "DateTimeOriginal"],
    });
    exif = formatExif(raw);
  } catch {
    exif = {};
  }

  const fileStat = await stat(inputPath);
  const checksum = await hashFile(inputPath);

  // Ensure an OG image object is available for first-party use
  await writeFile(join(publicDir, ".keep"), "").catch(() => undefined);

  return {
    id,
    filename: options.originalName ?? `${id}${safeOriginalExt}`,
    originalPath,
    mimeType,
    kind: options.kind ?? "photo",
    width,
    height,
    aspect,
    bytes: fileStat.size,
    variants,
    blurDataURL,
    dominantColor,
    alt: options.alt ?? "",
    credit: options.credit ?? "",
    exif,
    isPlaceholder: options.isPlaceholder ?? false,
    checksum,
  };
}

export async function removePublicFiles(uploadRoot: string, asset: any): Promise<void> {
  const tasks: Promise<unknown>[] = [];
  if (asset?.originalPath) {
    tasks.push(unlink(join(uploadRoot, asset.originalPath)).catch(() => undefined));
  }
  if (asset?.variants?.full) {
    // public/photos/<id>/ — resolve id from the URL and remove the whole
    // derivative directory so deletions do not leave empty folders behind.
    const match = String(asset.variants.full).match(/\/uploads\/photos\/([^/]+)\//);
    if (match) {
      const dir = join(uploadRoot, "public", "photos", match[1]);
      tasks.push(rm(dir, { recursive: true, force: true }).catch(() => undefined));
    }
  }
  await Promise.all(tasks);
}

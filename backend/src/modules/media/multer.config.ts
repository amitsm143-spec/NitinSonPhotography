import { BadRequestException } from "@nestjs/common";
import { diskStorage } from "multer";
import { MulterOptions } from "@nestjs/platform-express/multer/interfaces/multer-options.interface";
import { mkdirSync } from "fs";
import { randomUUID } from "crypto";
import { extname, resolve } from "path";

export function uploadRoot(): string {
  return resolve(process.cwd(), process.env.UPLOAD_DIR ?? "./storage/uploads");
}

export function maxUploadBytes(): number {
  return Number(process.env.MAX_UPLOAD_MB ?? 40) * 1024 * 1024;
}

export function multerOptions(maxFiles = 12): MulterOptions {
  const tempDir = resolve(uploadRoot(), "temp");
  mkdirSync(tempDir, { recursive: true });
  return {
    storage: diskStorage({
      destination: tempDir,
      filename: (_req, file, callback) => {
        callback(null, `${Date.now()}-${randomUUID()}${extname(file.originalname) || ".jpg"}`);
      },
    }),
    limits: {
      fileSize: maxUploadBytes(),
      files: maxFiles,
    },
    fileFilter: (_req, file, callback) => {
      if (!/^image\/(jpeg|png|webp|tiff|avif)$/i.test(file.mimetype)) {
        callback(new BadRequestException("Only JPEG, PNG, WebP, TIFF or AVIF images are accepted"), false);
        return;
      }
      callback(null, true);
    },
  };
}

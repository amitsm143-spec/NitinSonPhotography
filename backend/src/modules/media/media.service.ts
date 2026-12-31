import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { unlink } from "fs/promises";
import {
  MediaAsset,
  MediaAssetDocument,
} from "./schemas/media-asset.schema";
import { Photo, PhotoDocument } from "../photos/schemas/photo.schema";
import { Category, CategoryDocument } from "../categories/schemas/category.schema";
import { Video, VideoDocument } from "../videos/schemas/video.schema";
import { BtsPost, BtsPostDocument } from "../bts/schemas/bts-post.schema";
import { BioProfile, BioProfileDocument } from "../bio/schemas/bio-profile.schema";
import { processImage, removePublicFiles } from "./image-pipeline";
import { uploadRoot } from "./multer.config";
import { getPagination } from "../../common/utils/pagination";

export interface UploadOptions {
  kind?: string;
  alt?: string;
  credit?: string;
  isPlaceholder?: boolean;
  generateAvif?: boolean;
}

@Injectable()
export class MediaService {
  constructor(
    @InjectModel(MediaAsset.name)
    private readonly model: Model<MediaAssetDocument>,
    @InjectModel(Photo.name) private readonly photos: Model<PhotoDocument>,
    @InjectModel(Category.name) private readonly categories: Model<CategoryDocument>,
    @InjectModel(Video.name) private readonly videos: Model<VideoDocument>,
    @InjectModel(BtsPost.name) private readonly bts: Model<BtsPostDocument>,
    @InjectModel(BioProfile.name) private readonly bio: Model<BioProfileDocument>,
  ) {}

  get root(): string {
    return uploadRoot();
  }

  async processTempFile(file: Express.Multer.File, options: UploadOptions = {}) {
    if (!file?.path) throw new BadRequestException("No file uploaded");
    try {
      const processed = await processImage(file.path, {
        uploadRoot: this.root,
        kind: options.kind,
        alt: options.alt,
        credit: options.credit,
        isPlaceholder: options.isPlaceholder,
        generateAvif: options.generateAvif ?? true,
        originalName: file.originalname,
      });
      const asset = await this.model.create({
        filename: processed.filename,
        originalPath: processed.originalPath,
        mimeType: processed.mimeType,
        kind: processed.kind,
        width: processed.width,
        height: processed.height,
        aspect: processed.aspect,
        bytes: processed.bytes,
        variants: processed.variants,
        blurDataURL: processed.blurDataURL,
        dominantColor: processed.dominantColor,
        alt: processed.alt,
        credit: processed.credit,
        exif: processed.exif,
        isPlaceholder: processed.isPlaceholder,
      });
      return asset;
    } finally {
      await unlink(file.path).catch(() => undefined);
    }
  }

  async processMany(files: Express.Multer.File[], options: UploadOptions = {}) {
    if (!files?.length) throw new BadRequestException("No files uploaded");
    const results: MediaAssetDocument[] = [];
    for (const file of files) {
      results.push(await this.processTempFile(file, options));
    }
    return results;
  }

  async list(page?: string, limit?: string, kind?: string) {
    const pagination = getPagination(page, limit, 24, 100);
    const filter: Record<string, unknown> = {};
    if (kind) filter.kind = kind;
    const [items, total] = await Promise.all([
      this.model
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean()
        .exec(),
      this.model.countDocuments(filter).exec(),
    ]);
    return { items: items.map((item) => this.view(item)), meta: { total, ...pagination } };
  }

  async findById(id: string) {
    const asset = await this.model.findById(id).exec();
    if (!asset) throw new NotFoundException("Media asset not found");
    return asset;
  }

  async updateAlt(id: string, alt: string, credit?: string) {
    const asset = await this.findById(id);
    asset.alt = alt ?? asset.alt;
    if (credit !== undefined) asset.credit = credit;
    await asset.save();
    return asset;
  }

  async remove(id: string) {
    const asset = await this.findById(id);
    const [photos, categories, videos, bts, bio] = await Promise.all([
      this.photos.countDocuments({ asset: asset._id }),
      this.categories.countDocuments({ coverAsset: asset._id }),
      this.videos.countDocuments({ posterAsset: asset._id }),
      this.bts.countDocuments({ coverAsset: asset._id }),
      this.bio.countDocuments({ portraitAsset: asset._id }),
    ]);
    if (photos + categories + videos + bts + bio > 0) {
      throw new ConflictException(
        "This image is still in use. Detach it from the photograph, gallery cover, video or story first.",
      );
    }
    await removePublicFiles(this.root, asset);
    await asset.deleteOne();
    return { ok: true };
  }

  view(asset: any) {
    const plain = asset.toObject ? asset.toObject() : asset;
    const { originalPath, ...safe } = plain;
    return {
      id: String(plain._id),
      ...safe,
      url: plain.variants?.display ?? plain.variants?.full ?? "",
      thumbUrl: plain.variants?.thumb ?? plain.variants?.display ?? "",
      socialUrl: plain.variants?.social ?? "",
    };
  }
}

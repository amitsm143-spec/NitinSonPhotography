import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Video, VideoDocument } from "./schemas/video.schema";
import { CreateVideoDto } from "./dto/create-video.dto";
import { UpdateVideoDto } from "./dto/update-video.dto";
import { slugify } from "../../common/utils/slug";
import { imageView } from "../media/media.view";
import { VideoProvider } from "../../common/enums";

@Injectable()
export class VideosService {
  constructor(
    @InjectModel(Video.name) private readonly model: Model<VideoDocument>,
  ) {}

  view(video: any) {
    const plain = video.toObject ? video.toObject() : video;
    return {
      id: String(plain._id),
      title: plain.title,
      slug: plain.slug,
      category: plain.category ?? "Documentary",
      provider: plain.provider,
      url: plain.url ?? "",
      filePath: plain.filePath ?? "",
      description: plain.description ?? "",
      duration: plain.duration ?? "",
      order: plain.order ?? 0,
      published: plain.published !== false,
      isPlaceholder: Boolean(plain.isPlaceholder),
      poster: imageView(plain.posterAsset, "display"),
      createdAt: plain.createdAt,
    };
  }

  async listPublic() {
    const items = await this.model
      .find({ published: true })
      .sort({ order: 1, createdAt: -1 })
      .populate("posterAsset")
      .lean()
      .exec();
    return items.map((item) => this.view(item));
  }

  async listAdmin() {
    const items = await this.model
      .find()
      .sort({ order: 1, createdAt: -1 })
      .populate("posterAsset")
      .lean()
      .exec();
    return items.map((item) => this.view(item));
  }

  private async uniqueSlug(base: string, ignoreId?: string) {
    let slug = slugify(base) || "video";
    let suffix = 1;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const existing = await this.model.findOne({ slug }).select("_id").lean().exec();
      if (!existing || String(existing._id) === ignoreId) return slug;
      suffix += 1;
      slug = `${slugify(base)}-${suffix}`;
    }
  }

  async create(dto: CreateVideoDto) {
    const slug = await this.uniqueSlug(dto.slug || dto.title);
    const video = await this.model.create({
      title: dto.title.trim(),
      slug,
      category: dto.category ?? "Documentary",
      provider: dto.provider ?? VideoProvider.YouTube,
      url: dto.url ?? "",
      filePath: dto.filePath ?? "",
      posterAsset: dto.posterAssetId ? new Types.ObjectId(dto.posterAssetId) : null,
      description: dto.description ?? "",
      duration: dto.duration ?? "",
      order: dto.order ?? 0,
      published: dto.published ?? true,
      isPlaceholder: dto.isPlaceholder ?? false,
    });
    return this.byId(String(video._id));
  }

  async byId(id: string) {
    const video = await this.model.findById(id).populate("posterAsset").lean().exec();
    if (!video) throw new NotFoundException("Video not found");
    return this.view(video);
  }

  async update(id: string, dto: UpdateVideoDto) {
    const video = await this.model.findById(id).exec();
    if (!video) throw new NotFoundException("Video not found");
    if (dto.title !== undefined) video.title = dto.title.trim();
    if (dto.slug !== undefined && dto.slug !== video.slug) {
      video.slug = await this.uniqueSlug(dto.slug || dto.title || video.title, id);
    }
    if (dto.category !== undefined) video.category = dto.category;
    if (dto.provider !== undefined) video.provider = dto.provider;
    if (dto.url !== undefined) video.url = dto.url;
    if (dto.filePath !== undefined) video.filePath = dto.filePath;
    if (dto.posterAssetId !== undefined) {
      video.posterAsset = dto.posterAssetId ? new Types.ObjectId(dto.posterAssetId) : null;
    }
    if (dto.description !== undefined) video.description = dto.description;
    if (dto.duration !== undefined) video.duration = dto.duration;
    if (dto.order !== undefined) video.order = dto.order;
    if (dto.published !== undefined) video.published = dto.published;
    if (dto.isPlaceholder !== undefined) video.isPlaceholder = dto.isPlaceholder;
    await video.save();
    return this.byId(id);
  }

  async remove(id: string) {
    const video = await this.model.findById(id).exec();
    if (!video) throw new NotFoundException("Video not found");
    await video.deleteOne();
    return { ok: true };
  }
}

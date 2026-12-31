import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { BtsPost, BtsPostDocument } from "./schemas/bts-post.schema";
import { CreateBtsDto } from "./dto/create-bts.dto";
import { UpdateBtsDto } from "./dto/update-bts.dto";
import { slugify } from "../../common/utils/slug";
import { imageView } from "../media/media.view";
import { sanitizeRichText, stripHtml } from "../../common/utils/html";

@Injectable()
export class BtsService {
  constructor(
    @InjectModel(BtsPost.name) private readonly model: Model<BtsPostDocument>,
  ) {}

  view(post: any, includeContent = false) {
    const plain = post.toObject ? post.toObject() : post;
    const words = stripHtml(plain.content).split(/\s+/).filter(Boolean).length;
    return {
      id: String(plain._id),
      title: plain.title,
      slug: plain.slug,
      excerpt: plain.excerpt ?? "",
      ...(includeContent ? { content: plain.content ?? "" } : {}),
      gallery: plain.gallery ?? [],
      tags: plain.tags ?? [],
      publishedAt: plain.publishedAt,
      published: plain.published !== false,
      isPlaceholder: Boolean(plain.isPlaceholder),
      readingTime: Math.max(1, Math.round(words / 200)),
      cover: imageView(plain.coverAsset, "display"),
      createdAt: plain.createdAt,
    };
  }

  async listPublic() {
    const items = await this.model
      .find({ published: true })
      .sort({ publishedAt: -1 })
      .populate("coverAsset")
      .lean()
      .exec();
    return items.map((item) => this.view(item));
  }

  async bySlug(slug: string) {
    const post = await this.model
      .findOne({ slug: slug.toLowerCase(), published: true })
      .populate("coverAsset")
      .lean()
      .exec();
    if (!post) throw new NotFoundException("Story not found");
    return this.view(post, true);
  }

  async listAdmin() {
    const items = await this.model
      .find()
      .sort({ publishedAt: -1 })
      .populate("coverAsset")
      .lean()
      .exec();
    return items.map((item) => this.view(item));
  }

  async getAdmin(id: string) {
    const post = await this.model.findById(id).populate("coverAsset").lean().exec();
    if (!post) throw new NotFoundException("Story not found");
    return this.view(post, true);
  }

  private async uniqueSlug(base: string, ignoreId?: string) {
    let slug = slugify(base) || "field-note";
    let suffix = 1;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const existing = await this.model.findOne({ slug }).select("_id").lean().exec();
      if (!existing || String(existing._id) === ignoreId) return slug;
      suffix += 1;
      slug = `${slugify(base)}-${suffix}`;
    }
  }

  async create(dto: CreateBtsDto) {
    const slug = await this.uniqueSlug(dto.slug || dto.title);
    const post = await this.model.create({
      title: dto.title.trim(),
      slug,
      excerpt: dto.excerpt ?? "",
      coverAsset: dto.coverAssetId ? new Types.ObjectId(dto.coverAssetId) : null,
      content: sanitizeRichText(dto.content),
      gallery: dto.gallery ?? [],
      publishedAt: dto.publishedAt ? new Date(dto.publishedAt) : new Date(),
      tags: dto.tags ?? [],
      published: dto.published ?? true,
      isPlaceholder: dto.isPlaceholder ?? false,
    });
    return this.getAdmin(String(post._id));
  }

  async update(id: string, dto: UpdateBtsDto) {
    const post = await this.model.findById(id).exec();
    if (!post) throw new NotFoundException("Story not found");
    if (dto.title !== undefined) post.title = dto.title.trim();
    if (dto.slug !== undefined && dto.slug !== post.slug) {
      post.slug = await this.uniqueSlug(dto.slug || dto.title || post.title, id);
    }
    if (dto.excerpt !== undefined) post.excerpt = dto.excerpt;
    if (dto.coverAssetId !== undefined) {
      post.coverAsset = dto.coverAssetId ? new Types.ObjectId(dto.coverAssetId) : null;
    }
    if (dto.content !== undefined) post.content = sanitizeRichText(dto.content);
    if (dto.gallery !== undefined) post.gallery = dto.gallery;
    if (dto.publishedAt !== undefined) post.publishedAt = new Date(dto.publishedAt);
    if (dto.tags !== undefined) post.tags = dto.tags;
    if (dto.published !== undefined) post.published = dto.published;
    if (dto.isPlaceholder !== undefined) post.isPlaceholder = dto.isPlaceholder;
    await post.save();
    return this.getAdmin(id);
  }

  async remove(id: string) {
    const post = await this.model.findById(id).exec();
    if (!post) throw new NotFoundException("Story not found");
    await post.deleteOne();
    return { ok: true };
  }
}

import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Category, CategoryDocument } from "./schemas/category.schema";
import { Photo, PhotoDocument } from "../photos/schemas/photo.schema";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";
import { slugify } from "../../common/utils/slug";
import { imageView } from "../media/media.view";

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private readonly model: Model<CategoryDocument>,
    @InjectModel(Photo.name) private readonly photoModel: Model<PhotoDocument>,
  ) {}

  private async counts(): Promise<Map<string, number>> {
    const rows = await this.photoModel
      .aggregate([
        { $match: { status: "published" } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ])
      .exec();
    return new Map(rows.map((row) => [String(row._id), row.count as number]));
  }

  view(category: any, count = 0) {
    const plain = category.toObject ? category.toObject() : category;
    return {
      id: String(plain._id),
      name: plain.name,
      slug: plain.slug,
      description: plain.description ?? "",
      editorialDescription: plain.editorialDescription ?? "",
      order: plain.order ?? 0,
      active: plain.active !== false,
      seoTitle: plain.seoTitle ?? "",
      seoDescription: plain.seoDescription ?? "",
      isPlaceholder: Boolean(plain.isPlaceholder),
      cover: imageView(plain.coverAsset, "display"),
      group: plain.group?.name
        ? {
            id: String(plain.group._id),
            name: plain.group.name,
            slug: plain.group.slug,
          }
        : null,
      photoCount: count,
    };
  }

  async listPublic() {
    const [items, counts] = await Promise.all([
      this.model
        .find({ active: true })
        .sort({ order: 1, name: 1 })
        .populate("coverAsset")
        .populate("group")
        .lean()
        .exec(),
      this.counts(),
    ]);
    return items.map((item) => this.view(item, counts.get(String(item._id)) ?? 0));
  }

  async listAdmin() {
    const [items, counts] = await Promise.all([
      this.model
        .find()
        .sort({ order: 1, name: 1 })
        .populate("coverAsset")
        .populate("group")
        .lean()
        .exec(),
      this.counts(),
    ]);
    return items.map((item) => this.view(item, counts.get(String(item._id)) ?? 0));
  }

  async bySlug(slug: string, includeInactive = false) {
    const filter: Record<string, unknown> = { slug: slug.toLowerCase() };
    if (!includeInactive) filter.active = true;
    const category = await this.model
      .findOne(filter)
      .populate("coverAsset")
      .populate("group")
      .exec();
    if (!category) throw new NotFoundException("Gallery not found");
    const count = await this.photoModel.countDocuments({
      category: category._id,
      status: "published",
    } as any);
    return this.view(category, count);
  }

  async byId(id: string) {
    const category = await this.model.findById(id).exec();
    if (!category) throw new NotFoundException("Category not found");
    return category;
  }

  private async uniqueSlug(base: string, ignoreId?: string) {
    let slug = slugify(base) || "gallery";
    let suffix = 1;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const existing = await this.model.findOne({ slug }).select("_id").lean().exec();
      if (!existing || String(existing._id) === ignoreId) return slug;
      suffix += 1;
      slug = `${slugify(base)}-${suffix}`;
    }
  }

  async create(dto: CreateCategoryDto) {
    if (!dto.name?.trim()) throw new BadRequestException("Name is required");
    const slug = await this.uniqueSlug(dto.slug || dto.name);
    const category = await this.model.create({
      name: dto.name.trim(),
      slug,
      description: dto.description ?? "",
      editorialDescription: dto.editorialDescription ?? "",
      coverAsset: dto.coverAssetId ? new Types.ObjectId(dto.coverAssetId) : null,
      group: dto.groupId ? new Types.ObjectId(dto.groupId) : null,
      order: dto.order ?? 0,
      active: dto.active ?? true,
      seoTitle: dto.seoTitle ?? "",
      seoDescription: dto.seoDescription ?? "",
      isPlaceholder: dto.isPlaceholder ?? false,
    });
    return this.bySlug(category.slug, true);
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const category = await this.byId(id);
    if (dto.name !== undefined) category.name = dto.name.trim();
    if (dto.slug !== undefined && dto.slug !== category.slug) {
      category.slug = await this.uniqueSlug(dto.slug || dto.name || category.name, id);
    }
    if (dto.description !== undefined) category.description = dto.description;
    if (dto.editorialDescription !== undefined) {
      category.editorialDescription = dto.editorialDescription;
    }
    if (dto.coverAssetId !== undefined) {
      category.coverAsset = dto.coverAssetId ? new Types.ObjectId(dto.coverAssetId) : null;
    }
    if (dto.groupId !== undefined) {
      category.group = dto.groupId ? new Types.ObjectId(dto.groupId) : null;
    }
    if (dto.order !== undefined) category.order = dto.order;
    if (dto.active !== undefined) category.active = dto.active;
    if (dto.seoTitle !== undefined) category.seoTitle = dto.seoTitle;
    if (dto.seoDescription !== undefined) category.seoDescription = dto.seoDescription;
    if (dto.isPlaceholder !== undefined) category.isPlaceholder = dto.isPlaceholder;
    await category.save();
    return this.bySlug(category.slug, true);
  }

  async remove(id: string) {
    const category = await this.byId(id);
    const photos = await this.photoModel.countDocuments({ category: category._id });
    if (photos > 0) {
      throw new ConflictException(
        `This gallery still contains ${photos} photograph${photos === 1 ? "" : "s"}. Move or delete them first.`,
      );
    }
    await category.deleteOne();
    return { ok: true };
  }

  async reorder(ids: string[]) {
    await Promise.all(
      ids.map((id, index) =>
        this.model.updateOne({ _id: id }, { $set: { order: index } }).exec(),
      ),
    );
    return { ok: true };
  }
}

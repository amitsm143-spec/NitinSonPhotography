import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import {
  GalleryGroup,
  GalleryGroupDocument,
} from "./schemas/gallery-group.schema";
import { Category, CategoryDocument } from "../categories/schemas/category.schema";
import { CreateGalleryGroupDto } from "./dto/create-gallery-group.dto";
import { UpdateGalleryGroupDto } from "./dto/update-gallery-group.dto";
import { slugify } from "../../common/utils/slug";

@Injectable()
export class GalleryGroupsService {
  constructor(
    @InjectModel(GalleryGroup.name)
    private readonly model: Model<GalleryGroupDocument>,
    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,
  ) {}

  private async counts(): Promise<Map<string, number>> {
    const rows = await this.categoryModel
      .aggregate([
        { $match: { group: { $ne: null } } },
        { $group: { _id: "$group", count: { $sum: 1 } } },
      ])
      .exec();
    return new Map(rows.map((row) => [String(row._id), row.count as number]));
  }

  view(group: any, count = 0) {
    const plain = group.toObject ? group.toObject() : group;
    return {
      id: String(plain._id),
      name: plain.name,
      slug: plain.slug,
      description: plain.description ?? "",
      order: plain.order ?? 0,
      active: plain.active !== false,
      galleryCount: count,
    };
  }

  async listPublic() {
    const [items, counts] = await Promise.all([
      this.model.find({ active: true }).sort({ order: 1, name: 1 }).lean().exec(),
      this.counts(),
    ]);
    return items.map((item) => this.view(item, counts.get(String(item._id)) ?? 0));
  }

  async listAdmin() {
    const [items, counts] = await Promise.all([
      this.model.find().sort({ order: 1, name: 1 }).lean().exec(),
      this.counts(),
    ]);
    return items.map((item) => this.view(item, counts.get(String(item._id)) ?? 0));
  }

  async byId(id: string) {
    const group = await this.model.findById(id).exec();
    if (!group) throw new NotFoundException("Gallery category not found");
    return group;
  }

  private async uniqueSlug(base: string, ignoreId?: string) {
    let slug = slugify(base) || "category";
    let suffix = 1;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const existing = await this.model.findOne({ slug }).select("_id").lean().exec();
      if (!existing || String(existing._id) === ignoreId) return slug;
      suffix += 1;
      slug = `${slugify(base)}-${suffix}`;
    }
  }

  async create(dto: CreateGalleryGroupDto) {
    if (!dto.name?.trim()) throw new BadRequestException("Name is required");
    const slug = await this.uniqueSlug(dto.slug || dto.name);
    const group = await this.model.create({
      name: dto.name.trim(),
      slug,
      description: dto.description ?? "",
      order: dto.order ?? 0,
      active: dto.active ?? true,
    });
    return this.view(group);
  }

  async update(id: string, dto: UpdateGalleryGroupDto) {
    const group = await this.byId(id);
    if (dto.name !== undefined) group.name = dto.name.trim();
    if (dto.slug !== undefined && dto.slug !== group.slug) {
      group.slug = await this.uniqueSlug(dto.slug || dto.name || group.name, id);
    }
    if (dto.description !== undefined) group.description = dto.description;
    if (dto.order !== undefined) group.order = dto.order;
    if (dto.active !== undefined) group.active = dto.active;
    await group.save();
    return this.view(group);
  }

  async remove(id: string) {
    const group = await this.byId(id);
    await this.categoryModel
      .updateMany({ group: group._id }, { $set: { group: null } })
      .exec();
    await group.deleteOne();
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

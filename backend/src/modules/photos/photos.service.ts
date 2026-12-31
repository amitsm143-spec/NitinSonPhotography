import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Photo, PhotoDocument } from "./schemas/photo.schema";
import { Category, CategoryDocument } from "../categories/schemas/category.schema";
import { MediaAsset, MediaAssetDocument } from "../media/schemas/media-asset.schema";
import { MediaService } from "../media/media.service";
import { imageView } from "../media/media.view";
import { UpdatePhotoDto } from "./dto/update-photo.dto";
import { PhotoStatus, PUBLISHED_MEDIUMS } from "../../common/enums";
import { slugify } from "../../common/utils/slug";
import { getPagination, paginationMeta } from "../../common/utils/pagination";
import { sanitizeRichText } from "../../common/utils/html";

export interface PhotoCreateInput {
  title: string;
  categoryId: string;
  caption?: string;
  story?: string;
  location?: string;
  year?: number | null;
  publishedMedium?: string;
  publication?: string;
  credits?: string;
  camera?: Record<string, any>;
  printEdition?: Record<string, any>;
  tags?: string[];
  isFeatured?: boolean;
  status?: PhotoStatus;
  order?: number;
  alt?: string;
  isPlaceholder?: boolean;
}

@Injectable()
export class PhotosService {
  constructor(
    @InjectModel(Photo.name) private readonly model: Model<PhotoDocument>,
    @InjectModel(Category.name) private readonly categoryModel: Model<CategoryDocument>,
    @InjectModel(MediaAsset.name) private readonly assetModel: Model<MediaAssetDocument>,
    private readonly media: MediaService,
  ) {}

  view(photo: any) {
    const plain = photo.toObject ? photo.toObject() : photo;
    const category = plain.category;
    return {
      id: String(plain._id),
      title: plain.title,
      slug: plain.slug,
      caption: plain.caption ?? "",
      story: plain.story ?? "",
      location: plain.location ?? "",
      year: plain.year ?? null,
      publishedMedium: plain.publishedMedium ?? "Archive",
      publication: plain.publication ?? "",
      credits: plain.credits ?? "",
      camera: plain.camera ?? {},
      takenAt: plain.takenAt ?? null,
      printEdition: plain.printEdition ?? { available: false, currency: "INR" },
      tags: plain.tags ?? [],
      isFeatured: Boolean(plain.isFeatured),
      status: plain.status,
      order: plain.order ?? 0,
      isPlaceholder: Boolean(plain.isPlaceholder),
      createdAt: plain.createdAt,
      updatedAt: plain.updatedAt,
      category:
        category && category.name
          ? { id: String(category._id), name: category.name, slug: category.slug }
          : category
            ? { id: String(category) }
            : null,
      image: imageView(plain.asset, "full"),
    };
  }

  private async uniqueSlug(base: string, ignoreId?: string) {
    let slug = slugify(base) || "photograph";
    let suffix = 1;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const existing = await this.model.findOne({ slug }).select("_id").lean().exec();
      if (!existing || String(existing._id) === ignoreId) return slug;
      suffix += 1;
      slug = `${slugify(base)}-${suffix}`;
    }
  }

  async listPublic(query: Record<string, string | undefined>) {
    const { page, limit, skip } = getPagination(query.page, query.limit, 24, 100);
    const filter: Record<string, unknown> = { status: PhotoStatus.Published };

    if (query.featured === "true") filter.isFeatured = true;
    if (query.year) filter.year = Number(query.year);
    if (query.tag) filter.tags = query.tag;

    let category: any = null;
    if (query.category) {
      category = await this.categoryModel
        .findOne({ slug: query.category.toLowerCase(), active: true })
        .lean()
        .exec();
      if (!category) {
        return { items: [], meta: paginationMeta(0, page, limit) };
      }
      filter.category = category._id;
    }

    const sort: Record<string, 1 | -1> =
      query.sort === "order"
        ? { order: 1, createdAt: -1 }
        : { isFeatured: -1, order: -1, createdAt: -1 };

    const [items, total] = await Promise.all([
      this.model
        .find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate("category")
        .populate("asset")
        .lean()
        .exec(),
      this.model.countDocuments(filter).exec(),
    ]);

    return {
      items: items.map((item) => this.view(item)),
      meta: paginationMeta(total, page, limit),
    };
  }

  async getPublic(categorySlug: string, slug: string) {
    const category = await this.categoryModel
      .findOne({ slug: categorySlug.toLowerCase() })
      .lean()
      .exec();
    if (!category) throw new NotFoundException("Photograph not found");
    const photo = await this.model
      .findOne({ slug: slug.toLowerCase(), category: category._id, status: PhotoStatus.Published })
      .populate("category")
      .populate("asset")
      .lean()
      .exec();
    if (!photo) throw new NotFoundException("Photograph not found");
    return this.view(photo);
  }

  async getRelated(photoId: string, categoryId: string, limit = 6) {
    const items = await this.model
      .find({
        _id: { $ne: new Types.ObjectId(photoId) },
        category: new Types.ObjectId(categoryId),
        status: PhotoStatus.Published,
      })
      .sort({ isFeatured: -1, order: -1, createdAt: -1 })
      .limit(limit)
      .populate("category")
      .populate("asset")
      .lean()
      .exec();
    return items.map((item) => this.view(item));
  }

  async listAdmin(query: Record<string, string | undefined>) {
    const { page, limit, skip } = getPagination(query.page, query.limit, 30, 100);
    const filter: Record<string, unknown> = {};
    if (query.status) filter.status = query.status;
    if (query.featured === "true") filter.isFeatured = true;
    if (query.category) {
      filter.category = Types.ObjectId.isValid(query.category)
        ? new Types.ObjectId(query.category)
        : (await this.categoryModel.findOne({ slug: query.category }).select("_id").lean().exec())?._id;
    }
    if (query.q) {
      filter.$or = [
        { title: { $regex: query.q, $options: "i" } },
        { story: { $regex: query.q, $options: "i" } },
        { tags: { $regex: query.q, $options: "i" } },
      ];
    }
    if (query.placeholder === "true") filter.isPlaceholder = true;
    const [items, total] = await Promise.all([
      this.model
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("category")
        .populate("asset")
        .lean()
        .exec(),
      this.model.countDocuments(filter).exec(),
    ]);
    return { items: items.map((item) => this.view(item)), meta: paginationMeta(total, page, limit) };
  }

  private async requireCategory(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new BadRequestException("Invalid category");
    const category = await this.categoryModel.findById(id).lean().exec();
    if (!category) throw new BadRequestException("Choose a valid gallery");
    return category;
  }

  async create(input: PhotoCreateInput, file: Express.Multer.File) {
    if (!file) throw new BadRequestException("A photograph is required");
    if (!input.title?.trim()) throw new BadRequestException("Title is required");
    const category = await this.requireCategory(input.categoryId);
    const slug = await this.uniqueSlug(input.title);
    const asset = await this.media.processTempFile(file, {
      kind: "photo",
      alt: input.alt || input.title,
      isPlaceholder: input.isPlaceholder,
    });
    const photo = await this.model.create({
      title: input.title.trim(),
      slug,
      category: category._id,
      asset: asset._id,
      caption: input.caption ?? "",
      story: sanitizeRichText(input.story),
      location: input.location ?? "",
      year: input.year ?? null,
      publishedMedium: input.publishedMedium ?? "Archive",
      publication: input.publication ?? "",
      credits: input.credits ?? "",
      camera: input.camera ?? {},
      printEdition: input.printEdition ?? { available: false, currency: "INR" },
      tags: input.tags ?? [],
      isFeatured: input.isFeatured ?? false,
      status: input.status ?? PhotoStatus.Published,
      order: input.order ?? 0,
      isPlaceholder: input.isPlaceholder ?? Boolean(asset.isPlaceholder),
    });
    asset.photo = photo._id;
    await asset.save();
    return this.getPublic(String(category.slug), photo.slug);
  }

  async createBatch(
    files: Express.Multer.File[],
    categoryId: string,
    options: { isPlaceholder?: boolean; status?: PhotoStatus } = {},
  ) {
    if (!files?.length) throw new BadRequestException("No photographs uploaded");
    const category = await this.requireCategory(categoryId);
    const created: string[] = [];
    const errors: { file: string; message: string }[] = [];
    for (const file of files) {
      try {
        const base = file.originalname
          .replace(/\.[^.]+$/, "")
          .replace(/[-_]+/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        const title = base.length > 3 ? base : `Untitled frame ${new Date().toISOString()}`;
        const slug = await this.uniqueSlug(title);
        const asset = await this.media.processTempFile(file, {
          kind: "photo",
          alt: title,
          isPlaceholder: options.isPlaceholder,
        });
        const photo = await this.model.create({
          title,
          slug,
          category: category._id,
          asset: asset._id,
          caption: "",
          story: "",
          publishedMedium: "Archive",
          status: options.status ?? PhotoStatus.Draft,
          isPlaceholder: options.isPlaceholder ?? false,
        });
        asset.photo = photo._id;
        asset.isPlaceholder = options.isPlaceholder ?? false;
        await asset.save();
        created.push(photo.slug);
      } catch (error) {
        errors.push({ file: file.originalname, message: (error as Error).message });
      }
    }
    return { created: created.length, slugs: created, errors };
  }

  async byId(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new BadRequestException("Invalid photo id");
    const photo = await this.model.findById(id).exec();
    if (!photo) throw new NotFoundException("Photograph not found");
    return photo;
  }

  async getAdmin(id: string) {
    const photo = await this.model
      .findById(id)
      .populate("category")
      .populate("asset")
      .lean()
      .exec();
    if (!photo) throw new NotFoundException("Photograph not found");
    return this.view(photo);
  }

  async update(id: string, dto: UpdatePhotoDto) {
    const photo = await this.byId(id);
    if (dto.title !== undefined) photo.title = dto.title.trim();
    if (dto.slug !== undefined && dto.slug !== photo.slug) {
      photo.slug = await this.uniqueSlug(dto.slug || dto.title || photo.title, id);
    }
    if (dto.category !== undefined) {
      const category = await this.requireCategory(dto.category);
      photo.category = category._id;
    }
    if (dto.caption !== undefined) photo.caption = dto.caption;
    if (dto.story !== undefined) photo.story = sanitizeRichText(dto.story);
    if (dto.location !== undefined) photo.location = dto.location;
    if (dto.year !== undefined) photo.year = dto.year;
    if (dto.publishedMedium !== undefined) {
      photo.publishedMedium = PUBLISHED_MEDIUMS.includes(dto.publishedMedium as any)
        ? dto.publishedMedium
        : "Archive";
    }
    if (dto.publication !== undefined) photo.publication = dto.publication;
    if (dto.credits !== undefined) photo.credits = dto.credits;
    if (dto.camera !== undefined) photo.camera = dto.camera as any;
    if (dto.printEdition !== undefined) photo.printEdition = dto.printEdition as any;
    if (dto.tags !== undefined) photo.tags = dto.tags.map((tag) => tag.trim()).filter(Boolean);
    if (dto.isFeatured !== undefined) photo.isFeatured = dto.isFeatured;
    if (dto.status !== undefined) photo.status = dto.status;
    if (dto.order !== undefined) photo.order = dto.order;
    if (dto.isPlaceholder !== undefined) photo.isPlaceholder = dto.isPlaceholder;
    await photo.save();

    if (dto.alt !== undefined) {
      const asset = await this.assetModel.findById(photo.asset).exec();
      if (asset) {
        asset.alt = dto.alt;
        await asset.save();
      }
    }
    return this.getAdmin(id);
  }

  async setFeatured(id: string, isFeatured: boolean) {
    const photo = await this.byId(id);
    photo.isFeatured = isFeatured;
    await photo.save();
    return { id, isFeatured };
  }

  async setStatus(id: string, status: PhotoStatus) {
    const photo = await this.byId(id);
    photo.status = status;
    await photo.save();
    return { id, status };
  }

  async replaceImage(id: string, file: Express.Multer.File) {
    if (!file) throw new BadRequestException("A photograph is required");
    const photo = await this.byId(id);
    const previous = photo.asset ? String(photo.asset) : "";
    const asset = await this.media.processTempFile(file, {
      kind: "photo",
      alt: photo.title,
      isPlaceholder: photo.isPlaceholder,
    });
    asset.photo = photo._id;
    await asset.save();
    photo.asset = asset._id as any;
    await photo.save();
    if (previous) {
      await this.media.remove(previous).catch(() => undefined);
    }
    return this.getAdmin(id);
  }

  async remove(id: string) {
    const photo = await this.byId(id);
    const assetId = photo.asset ? String(photo.asset) : "";
    await photo.deleteOne();
    if (assetId) {
      await this.media.remove(assetId).catch(() => undefined);
    }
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

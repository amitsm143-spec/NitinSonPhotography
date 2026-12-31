import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor, FilesInterceptor } from "@nestjs/platform-express";
import { ApiConsumes, ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { PhotosService, PhotoCreateInput } from "./photos.service";
import { multerOptions } from "../media/multer.config";
import { PhotoStatus } from "../../common/enums";
import { Public } from "../../common/decorators/public.decorator";
import { RevalidateService } from "../revalidate/revalidate.service";
import { UpdatePhotoDto } from "./dto/update-photo.dto";

function json<T>(value: unknown, fallback: T): T {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "object") return value as T;
  try {
    return JSON.parse(String(value)) as T;
  } catch {
    return fallback;
  }
}

function csvList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).map((item) => item.trim()).filter(Boolean);
  if (!value) return [];
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toNumber(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function toBool(value: unknown, fallback = false): boolean {
  if (typeof value === "boolean") return value;
  if (value === "true" || value === "1") return true;
  if (value === "false" || value === "0") return false;
  return fallback;
}

@ApiTags("photos")
@Controller()
export class PhotosController {
  constructor(
    private readonly photos: PhotosService,
    private readonly revalidate: RevalidateService,
  ) {}

  @Public()
  @Get("photos")
  list(@Query() query: Record<string, string | undefined>) {
    return this.photos.listPublic(query);
  }

  @Public()
  @Get("photos/:categorySlug/:slug")
  async detail(@Param("categorySlug") categorySlug: string, @Param("slug") slug: string) {
    const photo = await this.photos.getPublic(categorySlug, slug);
    const related = await this.photos.getRelated(
      photo.id,
      photo.category?.id ?? "",
      6,
    );
    return { ...photo, related };
  }

  @ApiCookieAuth("ns_access")
  @Get("admin/photos")
  adminList(@Query() query: Record<string, string | undefined>) {
    return this.photos.listAdmin(query);
  }

  @ApiCookieAuth("ns_access")
  @Get("admin/photos/:id")
  adminDetail(@Param("id") id: string) {
    return this.photos.getAdmin(id);
  }

  @ApiCookieAuth("ns_access")
  @Post("admin/photos")
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(FileInterceptor("image", multerOptions(1)))
  async create(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: Record<string, any>,
  ) {
    const input: PhotoCreateInput = {
      title: body.title ?? "",
      categoryId: body.categoryId ?? body.category ?? "",
      caption: body.caption ?? "",
      story: body.story ?? "",
      location: body.location ?? "",
      year: toNumber(body.year),
      publishedMedium: body.publishedMedium ?? "Archive",
      publication: body.publication ?? "",
      credits: body.credits ?? "",
      camera: json(body.camera, {}),
      printEdition: json(body.printEdition, { available: false, currency: "INR" }),
      tags: csvList(body.tags),
      isFeatured: toBool(body.isFeatured),
      status: (body.status as PhotoStatus) || PhotoStatus.Published,
      order: toNumber(body.order) ?? 0,
      alt: body.alt ?? "",
      isPlaceholder: toBool(body.isPlaceholder),
    };
    const photo = await this.photos.create(input, file);
    await this.revalidate.tags(["photos", "home", `category:${photo.category?.slug ?? ""}`]);
    return photo;
  }

  @ApiCookieAuth("ns_access")
  @Post("admin/photos/batch")
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(FilesInterceptor("images", 20, multerOptions(20)))
  async batch(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() body: Record<string, string>,
  ) {
    const categoryId = body.categoryId ?? body.category;
    if (!categoryId) throw new BadRequestException("Choose a gallery for this batch");
    const result = await this.photos.createBatch(files, categoryId, {
      isPlaceholder: toBool(body.isPlaceholder),
      status: (body.status as PhotoStatus) || PhotoStatus.Draft,
    });
    await this.revalidate.tags(["photos", "home"]);
    return result;
  }

  @ApiCookieAuth("ns_access")
  @Patch("admin/photos/reorder")
  async reorder(@Body() body: { ids: string[] }) {
    const result = await this.photos.reorder(body.ids ?? []);
    await this.revalidate.tags(["photos", "home"]);
    return result;
  }

  @ApiCookieAuth("ns_access")
  @Patch("admin/photos/:id/featured")
  async featured(@Param("id") id: string, @Body() body: { isFeatured: boolean }) {
    const result = await this.photos.setFeatured(id, Boolean(body.isFeatured));
    await this.revalidate.tags(["photos", "home"]);
    return result;
  }

  @ApiCookieAuth("ns_access")
  @Patch("admin/photos/:id/status")
  async status(@Param("id") id: string, @Body() body: { status: PhotoStatus }) {
    const result = await this.photos.setStatus(id, body.status);
    await this.revalidate.tags(["photos", "home"]);
    return result;
  }

  @ApiCookieAuth("ns_access")
  @Post("admin/photos/:id/image")
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(FileInterceptor("image", multerOptions(1)))
  async replaceImage(
    @Param("id") id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const photo = await this.photos.replaceImage(id, file);
    await this.revalidate.tags(["photos", "home", `photo:${photo.slug}`]);
    return photo;
  }

  @ApiCookieAuth("ns_access")
  @Patch("admin/photos/:id")
  async update(@Param("id") id: string, @Body() dto: UpdatePhotoDto) {
    const photo = await this.photos.update(id, dto);
    await this.revalidate.tags(["photos", "home", `photo:${photo.slug}`]);
    return photo;
  }

  @ApiCookieAuth("ns_access")
  @Delete("admin/photos/:id")
  async remove(@Param("id") id: string) {
    const result = await this.photos.remove(id);
    await this.revalidate.tags(["photos", "home"]);
    return result;
  }
}

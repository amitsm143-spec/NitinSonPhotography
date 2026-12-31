import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import { ApiCookieAuth, ApiConsumes, ApiTags } from "@nestjs/swagger";
import { MediaService } from "./media.service";
import { multerOptions } from "./multer.config";

@ApiTags("admin-media")
@ApiCookieAuth("ns_access")
@Controller("admin/media")
export class MediaController {
  constructor(private readonly media: MediaService) {}

  @Get()
  list(
    @Query("page") page?: string,
    @Query("limit") limit?: string,
    @Query("kind") kind?: string,
  ) {
    return this.media.list(page, limit, kind);
  }

  @Post("upload")
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(FilesInterceptor("files", 12, multerOptions(12)))
  async upload(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() body: Record<string, string>,
  ) {
    const assets = await this.media.processMany(files, {
      kind: body.kind || "media",
      alt: body.alt || "",
      credit: body.credit || "",
      isPlaceholder: body.isPlaceholder === "true",
    });
    return assets.map((asset) => this.media.view(asset));
  }

  @Patch(":id")
  async update(
    @Param("id") id: string,
    @Body() body: { alt?: string; credit?: string },
  ) {
    const asset = await this.media.updateAlt(id, body.alt ?? "", body.credit);
    return this.media.view(asset);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.media.remove(id);
  }
}

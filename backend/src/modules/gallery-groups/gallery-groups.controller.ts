import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { GalleryGroupsService } from "./gallery-groups.service";
import { CreateGalleryGroupDto } from "./dto/create-gallery-group.dto";
import { UpdateGalleryGroupDto } from "./dto/update-gallery-group.dto";
import { Public } from "../../common/decorators/public.decorator";
import { RevalidateService } from "../revalidate/revalidate.service";

@ApiTags("gallery-categories")
@Controller()
export class GalleryGroupsController {
  constructor(
    private readonly groups: GalleryGroupsService,
    private readonly revalidate: RevalidateService,
  ) {}

  @Public()
  @Get("gallery-categories")
  list() {
    return this.groups.listPublic();
  }

  @ApiCookieAuth("ns_access")
  @Get("admin/gallery-categories")
  listAdmin() {
    return this.groups.listAdmin();
  }

  @ApiCookieAuth("ns_access")
  @Post("admin/gallery-categories")
  async create(@Body() dto: CreateGalleryGroupDto) {
    const group = await this.groups.create(dto);
    await this.revalidate.site(["categories", "gallery-categories"]);
    return group;
  }

  @ApiCookieAuth("ns_access")
  @Patch("admin/gallery-categories/:id")
  async update(@Param("id") id: string, @Body() dto: UpdateGalleryGroupDto) {
    const group = await this.groups.update(id, dto);
    await this.revalidate.site(["categories", "gallery-categories"]);
    return group;
  }

  @ApiCookieAuth("ns_access")
  @Delete("admin/gallery-categories/:id")
  async remove(@Param("id") id: string) {
    const result = await this.groups.remove(id);
    await this.revalidate.site(["categories", "gallery-categories"]);
    return result;
  }

  @ApiCookieAuth("ns_access")
  @Post("admin/gallery-categories/reorder")
  async reorder(@Body() body: { ids?: string[] }) {
    const result = await this.groups.reorder(body?.ids ?? []);
    await this.revalidate.site(["categories", "gallery-categories"]);
    return result;
  }
}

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
import { CategoriesService } from "./categories.service";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";
import { Public } from "../../common/decorators/public.decorator";
import { RevalidateService } from "../revalidate/revalidate.service";

@ApiTags("categories")
@Controller()
export class CategoriesController {
  constructor(
    private readonly categories: CategoriesService,
    private readonly revalidate: RevalidateService,
  ) {}

  @Public()
  @Get("categories")
  list() {
    return this.categories.listPublic();
  }

  @Public()
  @Get("categories/:slug")
  bySlug(@Param("slug") slug: string) {
    return this.categories.bySlug(slug);
  }

  @ApiCookieAuth("ns_access")
  @Get("admin/categories")
  listAdmin() {
    return this.categories.listAdmin();
  }

  @ApiCookieAuth("ns_access")
  @Post("admin/categories")
  async create(@Body() dto: CreateCategoryDto) {
    const result = await this.categories.create(dto);
    await this.revalidate.tags(["categories", "home", "photos"]);
    return result;
  }

  @ApiCookieAuth("ns_access")
  @Patch("admin/categories/reorder")
  async reorder(@Body() body: { ids: string[] }) {
    const result = await this.categories.reorder(body.ids ?? []);
    await this.revalidate.tags(["categories", "home"]);
    return result;
  }

  @ApiCookieAuth("ns_access")
  @Patch("admin/categories/:id")
  async update(@Param("id") id: string, @Body() dto: UpdateCategoryDto) {
    const result = await this.categories.update(id, dto);
    await this.revalidate.tags(["categories", "home", "photos", `category:${result.slug}`]);
    return result;
  }

  @ApiCookieAuth("ns_access")
  @Delete("admin/categories/:id")
  async remove(@Param("id") id: string) {
    const result = await this.categories.remove(id);
    await this.revalidate.tags(["categories", "home", "photos"]);
    return result;
  }
}

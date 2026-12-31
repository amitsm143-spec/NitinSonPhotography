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
import { BtsService } from "./bts.service";
import { CreateBtsDto } from "./dto/create-bts.dto";
import { UpdateBtsDto } from "./dto/update-bts.dto";
import { Public } from "../../common/decorators/public.decorator";
import { RevalidateService } from "../revalidate/revalidate.service";

@ApiTags("behind-the-scenes")
@Controller()
export class BtsController {
  constructor(
    private readonly bts: BtsService,
    private readonly revalidate: RevalidateService,
  ) {}

  @Public()
  @Get("bts")
  list() {
    return this.bts.listPublic();
  }

  @Public()
  @Get("bts/:slug")
  bySlug(@Param("slug") slug: string) {
    return this.bts.bySlug(slug);
  }

  @ApiCookieAuth("ns_access")
  @Get("admin/bts")
  listAdmin() {
    return this.bts.listAdmin();
  }

  @ApiCookieAuth("ns_access")
  @Get("admin/bts/:id")
  getAdmin(@Param("id") id: string) {
    return this.bts.getAdmin(id);
  }

  @ApiCookieAuth("ns_access")
  @Post("admin/bts")
  async create(@Body() dto: CreateBtsDto) {
    const result = await this.bts.create(dto);
    await this.revalidate.tags(["bts", "home"]);
    return result;
  }

  @ApiCookieAuth("ns_access")
  @Patch("admin/bts/:id")
  async update(@Param("id") id: string, @Body() dto: UpdateBtsDto) {
    const result = await this.bts.update(id, dto);
    await this.revalidate.tags(["bts", "home", `bts:${result.slug}`]);
    return result;
  }

  @ApiCookieAuth("ns_access")
  @Delete("admin/bts/:id")
  async remove(@Param("id") id: string) {
    const result = await this.bts.remove(id);
    await this.revalidate.tags(["bts", "home"]);
    return result;
  }
}

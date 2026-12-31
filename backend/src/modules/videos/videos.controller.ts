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
import { VideosService } from "./videos.service";
import { CreateVideoDto } from "./dto/create-video.dto";
import { UpdateVideoDto } from "./dto/update-video.dto";
import { Public } from "../../common/decorators/public.decorator";
import { RevalidateService } from "../revalidate/revalidate.service";

@ApiTags("videos")
@Controller()
export class VideosController {
  constructor(
    private readonly videos: VideosService,
    private readonly revalidate: RevalidateService,
  ) {}

  @Public()
  @Get("videos")
  list() {
    return this.videos.listPublic();
  }

  @ApiCookieAuth("ns_access")
  @Get("admin/videos")
  listAdmin() {
    return this.videos.listAdmin();
  }

  @ApiCookieAuth("ns_access")
  @Post("admin/videos")
  async create(@Body() dto: CreateVideoDto) {
    const result = await this.videos.create(dto);
    await this.revalidate.tags(["videos", "home"]);
    return result;
  }

  @ApiCookieAuth("ns_access")
  @Patch("admin/videos/:id")
  async update(@Param("id") id: string, @Body() dto: UpdateVideoDto) {
    const result = await this.videos.update(id, dto);
    await this.revalidate.tags(["videos", "home"]);
    return result;
  }

  @ApiCookieAuth("ns_access")
  @Delete("admin/videos/:id")
  async remove(@Param("id") id: string) {
    const result = await this.videos.remove(id);
    await this.revalidate.tags(["videos", "home"]);
    return result;
  }
}

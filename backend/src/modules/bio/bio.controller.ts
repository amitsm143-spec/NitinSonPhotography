import { Body, Controller, Get, Patch } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { BioService } from "./bio.service";
import { UpdateBioDto } from "./dto/update-bio.dto";
import { Public } from "../../common/decorators/public.decorator";
import { RevalidateService } from "../revalidate/revalidate.service";

@ApiTags("bio")
@Controller()
export class BioController {
  constructor(
    private readonly bio: BioService,
    private readonly revalidate: RevalidateService,
  ) {}

  @Public()
  @Get("bio")
  view() {
    return this.bio.view();
  }

  @ApiCookieAuth("ns_access")
  @Get("admin/bio")
  adminView() {
    return this.bio.view();
  }

  @ApiCookieAuth("ns_access")
  @Patch("admin/bio")
  async update(@Body() dto: UpdateBioDto) {
    const result = await this.bio.update(dto);
    await this.revalidate.tags(["bio", "home"]);
    return result;
  }
}

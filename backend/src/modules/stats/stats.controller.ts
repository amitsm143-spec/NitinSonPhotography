import { Controller, Get } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { StatsService } from "./stats.service";

@ApiTags("admin-stats")
@ApiCookieAuth("ns_access")
@Controller("admin/stats")
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  @Get()
  overview() {
    return this.stats.overview();
  }
}

import { Controller, Get } from "@nestjs/common";
import { InjectConnection } from "@nestjs/mongoose";
import { Connection } from "mongoose";
import { Public } from "../../common/decorators/public.decorator";

@Controller("health")
export class HealthController {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  @Public()
  @Get()
  health() {
    const states = ["disconnected", "connected", "connecting", "disconnecting"];
    return {
      status: this.connection.readyState === 1 ? "ok" : "degraded",
      database: states[this.connection.readyState] ?? "unknown",
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }
}

import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Patch,
  Post,
} from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { SettingsService } from "./settings.service";
import { UpdateSettingsDto } from "./dto/update-settings.dto";
import { Public } from "../../common/decorators/public.decorator";
import { MailService } from "../mail/mail.service";
import { RevalidateService } from "../revalidate/revalidate.service";

@ApiTags("settings")
@Controller()
export class SettingsController {
  constructor(
    private readonly settings: SettingsService,
    private readonly mail: MailService,
    private readonly revalidate: RevalidateService,
  ) {}

  @Public()
  @Get("settings/public")
  publicSettings() {
    return this.settings.publicView();
  }

  @ApiCookieAuth("ns_access")
  @Get("admin/settings")
  adminSettings() {
    return this.settings.adminView();
  }

  @ApiCookieAuth("ns_access")
  @Patch("admin/settings")
  async update(@Body() dto: UpdateSettingsDto) {
    const result = await this.settings.update(dto as Record<string, any>);
    await this.revalidate.site(["settings"]);
    return result;
  }

  @ApiCookieAuth("ns_access")
  @Post("admin/settings/smtp/test")
  async testSmtp(@Body() body: { to?: string }) {
    const { config, source } = await this.settings.resolveSmtp();
    if (source === "none" || !config.host) {
      throw new BadRequestException("SMTP is not configured yet.");
    }
    const to = body?.to || config.fromEmail;
    await this.mail.verify(config);
    if (to) {
      await this.mail.send(config, {
        to,
        subject: "Nitin Sonawane Photography — SMTP test",
        html: `<p>Your studio email settings are working.</p><p>Sent from the admin panel.</p>`,
      });
    }
    return { ok: true, source };
  }
}

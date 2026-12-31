import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { SettingsService } from "./settings.service";
import { SettingsController } from "./settings.controller";
import { SiteSettings, SiteSettingsSchema } from "./schemas/site-settings.schema";
import { MediaAsset, MediaAssetSchema } from "../media/schemas/media-asset.schema";
import { MailModule } from "../mail/mail.module";
import { RevalidateModule } from "../revalidate/revalidate.module";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SiteSettings.name, schema: SiteSettingsSchema },
      { name: MediaAsset.name, schema: MediaAssetSchema },
    ]),
    MailModule,
    RevalidateModule,
  ],
  controllers: [SettingsController],
  providers: [SettingsService],
  exports: [SettingsService],
})
export class SettingsModule {}

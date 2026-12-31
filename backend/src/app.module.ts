import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { MongooseModule } from "@nestjs/mongoose";
import { ServeStaticModule } from "@nestjs/serve-static";
import { resolve } from "path";
import { validateEnv } from "./config/env.validation";
import { CommonModule } from "./common/common.module";
import { JwtAuthGuard } from "./common/guards/jwt-auth.guard";
import { RolesGuard } from "./common/guards/roles.guard";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { CategoriesModule } from "./modules/categories/categories.module";
import { GalleryGroupsModule } from "./modules/gallery-groups/gallery-groups.module";
import { MediaModule } from "./modules/media/media.module";
import { PhotosModule } from "./modules/photos/photos.module";
import { VideosModule } from "./modules/videos/videos.module";
import { BtsModule } from "./modules/bts/bts.module";
import { BioModule } from "./modules/bio/bio.module";
import { InquiriesModule } from "./modules/inquiries/inquiries.module";
import { AutoRepliesModule } from "./modules/auto-replies/auto-replies.module";
import { SettingsModule } from "./modules/settings/settings.module";
import { MailModule } from "./modules/mail/mail.module";
import { RevalidateModule } from "./modules/revalidate/revalidate.module";
import { StatsModule } from "./modules/stats/stats.module";
import { HealthModule } from "./modules/health/health.module";

const uploadRoot = resolve(
  process.cwd(),
  process.env.UPLOAD_DIR ?? "./storage/uploads",
);

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnv,
    }),
    MongooseModule.forRootAsync({
      useFactory: () => ({
        uri: process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/nitin_sonawane_photography",
        autoIndex: process.env.NODE_ENV !== "production",
        serverSelectionTimeoutMS: 8000,
      }),
    }),
    ServeStaticModule.forRoot({
      rootPath: resolve(uploadRoot, "public"),
      serveRoot: "/uploads",
      serveStaticOptions: {
        maxAge: "30d",
        immutable: true,
        fallthrough: false,
        index: false,
      },
    }),
    MailModule,
    UsersModule,
    CommonModule,
    AuthModule,
    MediaModule,
    CategoriesModule,
    GalleryGroupsModule,
    PhotosModule,
    VideosModule,
    BtsModule,
    BioModule,
    InquiriesModule,
    AutoRepliesModule,
    SettingsModule,
    RevalidateModule,
    StatsModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}

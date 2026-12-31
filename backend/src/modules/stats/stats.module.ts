import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { StatsService } from "./stats.service";
import { StatsController } from "./stats.controller";
import { Category, CategorySchema } from "../categories/schemas/category.schema";
import { Photo, PhotoSchema } from "../photos/schemas/photo.schema";
import { Video, VideoSchema } from "../videos/schemas/video.schema";
import { BtsPost, BtsPostSchema } from "../bts/schemas/bts-post.schema";
import { Inquiry, InquirySchema } from "../inquiries/schemas/inquiry.schema";
import { MediaAsset, MediaAssetSchema } from "../media/schemas/media-asset.schema";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Category.name, schema: CategorySchema },
      { name: Photo.name, schema: PhotoSchema },
      { name: Video.name, schema: VideoSchema },
      { name: BtsPost.name, schema: BtsPostSchema },
      { name: Inquiry.name, schema: InquirySchema },
      { name: MediaAsset.name, schema: MediaAssetSchema },
    ]),
  ],
  controllers: [StatsController],
  providers: [StatsService],
})
export class StatsModule {}

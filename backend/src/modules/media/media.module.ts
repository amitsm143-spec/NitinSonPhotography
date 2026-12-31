import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { MediaService } from "./media.service";
import { MediaController } from "./media.controller";
import { MediaAsset, MediaAssetSchema } from "./schemas/media-asset.schema";
import { Photo, PhotoSchema } from "../photos/schemas/photo.schema";
import { Category, CategorySchema } from "../categories/schemas/category.schema";
import { Video, VideoSchema } from "../videos/schemas/video.schema";
import { BtsPost, BtsPostSchema } from "../bts/schemas/bts-post.schema";
import { BioProfile, BioProfileSchema } from "../bio/schemas/bio-profile.schema";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: MediaAsset.name, schema: MediaAssetSchema },
      { name: Photo.name, schema: PhotoSchema },
      { name: Category.name, schema: CategorySchema },
      { name: Video.name, schema: VideoSchema },
      { name: BtsPost.name, schema: BtsPostSchema },
      { name: BioProfile.name, schema: BioProfileSchema },
    ]),
  ],
  controllers: [MediaController],
  providers: [MediaService],
  exports: [MediaService, MongooseModule],
})
export class MediaModule {}

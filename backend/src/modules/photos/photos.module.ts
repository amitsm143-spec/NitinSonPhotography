import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { PhotosService } from "./photos.service";
import { PhotosController } from "./photos.controller";
import { Photo, PhotoSchema } from "./schemas/photo.schema";
import { Category, CategorySchema } from "../categories/schemas/category.schema";
import { MediaAsset, MediaAssetSchema } from "../media/schemas/media-asset.schema";
import { MediaModule } from "../media/media.module";
import { RevalidateModule } from "../revalidate/revalidate.module";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Photo.name, schema: PhotoSchema },
      { name: Category.name, schema: CategorySchema },
      { name: MediaAsset.name, schema: MediaAssetSchema },
    ]),
    MediaModule,
    RevalidateModule,
  ],
  controllers: [PhotosController],
  providers: [PhotosService],
  exports: [PhotosService, MongooseModule],
})
export class PhotosModule {}

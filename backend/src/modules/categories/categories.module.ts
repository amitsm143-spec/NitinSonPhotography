import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { CategoriesService } from "./categories.service";
import { CategoriesController } from "./categories.controller";
import { Category, CategorySchema } from "./schemas/category.schema";
import { Photo, PhotoSchema } from "../photos/schemas/photo.schema";
import { RevalidateModule } from "../revalidate/revalidate.module";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Category.name, schema: CategorySchema },
      { name: Photo.name, schema: PhotoSchema },
    ]),
    RevalidateModule,
  ],
  controllers: [CategoriesController],
  providers: [CategoriesService],
  exports: [CategoriesService],
})
export class CategoriesModule {}

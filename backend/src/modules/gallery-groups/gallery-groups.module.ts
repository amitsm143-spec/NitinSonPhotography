import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { GalleryGroupsService } from "./gallery-groups.service";
import { GalleryGroupsController } from "./gallery-groups.controller";
import {
  GalleryGroup,
  GalleryGroupSchema,
} from "./schemas/gallery-group.schema";
import { Category, CategorySchema } from "../categories/schemas/category.schema";
import { RevalidateModule } from "../revalidate/revalidate.module";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: GalleryGroup.name, schema: GalleryGroupSchema },
      { name: Category.name, schema: CategorySchema },
    ]),
    RevalidateModule,
  ],
  controllers: [GalleryGroupsController],
  providers: [GalleryGroupsService],
  exports: [GalleryGroupsService],
})
export class GalleryGroupsModule {}

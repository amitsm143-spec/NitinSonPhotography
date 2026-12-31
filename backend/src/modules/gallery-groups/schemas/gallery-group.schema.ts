import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type GalleryGroupDocument = HydratedDocument<GalleryGroup>;

@Schema({ timestamps: true, collection: "gallerygroups" })
export class GalleryGroup {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, index: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ default: "" })
  description: string;

  @Prop({ default: 0 })
  order: number;

  @Prop({ default: true, index: true })
  active: boolean;
}

export const GalleryGroupSchema = SchemaFactory.createForClass(GalleryGroup);
GalleryGroupSchema.index({ order: 1, name: 1 });

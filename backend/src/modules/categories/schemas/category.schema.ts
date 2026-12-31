import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type CategoryDocument = HydratedDocument<Category>;

@Schema({ timestamps: true, collection: "categories" })
export class Category {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, index: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ default: "" })
  description: string;

  @Prop({ default: "" })
  editorialDescription: string;

  @Prop({ type: Types.ObjectId, ref: "MediaAsset", default: null })
  coverAsset?: Types.ObjectId | null;

  @Prop({ type: Types.ObjectId, ref: "GalleryGroup", default: null })
  group?: Types.ObjectId | null;

  @Prop({ default: 0 })
  order: number;

  @Prop({ default: true, index: true })
  active: boolean;

  @Prop({ default: "" })
  seoTitle: string;

  @Prop({ default: "" })
  seoDescription: string;

  @Prop({ default: false })
  isPlaceholder: boolean;
}

export const CategorySchema = SchemaFactory.createForClass(Category);
CategorySchema.index({ active: 1, order: 1 });

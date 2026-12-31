import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type BtsPostDocument = HydratedDocument<BtsPost>;

@Schema({ timestamps: true, collection: "btsposts" })
export class BtsPost {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, unique: true, index: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ default: "" })
  excerpt: string;

  @Prop({ type: Types.ObjectId, ref: "MediaAsset", default: null })
  coverAsset?: Types.ObjectId | null;

  @Prop({ default: "" })
  content: string;

  @Prop({ type: [String], default: [] })
  gallery: string[];

  @Prop({ type: Date, default: () => new Date(), index: true })
  publishedAt: Date;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ default: true, index: true })
  published: boolean;

  @Prop({ default: false })
  isPlaceholder: boolean;
}

export const BtsPostSchema = SchemaFactory.createForClass(BtsPost);

import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { PhotoStatus, PUBLISHED_MEDIUMS } from "../../../common/enums";

export type PhotoDocument = HydratedDocument<Photo>;

export interface CameraMetadata {
  make?: string;
  model?: string;
  lens?: string;
  iso?: string;
  shutter?: string;
  aperture?: string;
  focalLength?: string;
}

export interface PrintEdition {
  available: boolean;
  editionSize?: number;
  price?: number;
  currency?: string;
  paper?: string;
  notes?: string;
}

@Schema({ timestamps: true, collection: "photos" })
export class Photo {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, unique: true, index: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ type: Types.ObjectId, ref: "Category", required: true, index: true })
  category: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "MediaAsset", required: true })
  asset: Types.ObjectId;

  @Prop({ default: "" })
  caption: string;

  @Prop({ default: "" })
  story: string;

  @Prop({ default: "" })
  location: string;

  @Prop({ type: Number, default: null, index: true })
  year?: number | null;

  @Prop({ type: String, enum: PUBLISHED_MEDIUMS, default: "Archive" })
  publishedMedium: string;

  @Prop({ default: "" })
  publication: string;

  @Prop({ default: "" })
  credits: string;

  @Prop({ type: Object, default: {} })
  camera: CameraMetadata;

  @Prop({ type: Date, default: null })
  takenAt?: Date | null;

  @Prop({
    type: Object,
    default: { available: false, currency: "INR" },
  })
  printEdition: PrintEdition;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ default: false, index: true })
  isFeatured: boolean;

  @Prop({ type: String, enum: PhotoStatus, default: PhotoStatus.Published, index: true })
  status: PhotoStatus;

  @Prop({ default: 0 })
  order: number;

  @Prop({ default: false })
  isPlaceholder: boolean;
}

export const PhotoSchema = SchemaFactory.createForClass(Photo);
PhotoSchema.index({ category: 1, status: 1, order: -1 });
PhotoSchema.index({ status: 1, isFeatured: -1, createdAt: -1 });
PhotoSchema.index({ title: "text", story: "text", tags: "text", caption: "text" });

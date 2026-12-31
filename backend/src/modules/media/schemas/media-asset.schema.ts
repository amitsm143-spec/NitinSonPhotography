import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type MediaAssetDocument = HydratedDocument<MediaAsset>;

export interface MediaVariants {
  thumb?: string;
  display?: string;
  full?: string;
  social?: string;
  avif?: string;
}

export interface PhotoExif {
  make?: string;
  model?: string;
  lens?: string;
  iso?: string;
  shutter?: string;
  aperture?: string;
  focalLength?: string;
  dateTaken?: string;
}

@Schema({ timestamps: true, collection: "mediaassets" })
export class MediaAsset {
  @Prop({ required: true })
  filename: string;

  @Prop({ required: true })
  originalPath: string;

  @Prop({ required: true })
  mimeType: string;

  @Prop({ required: true })
  kind: string;

  @Prop({ required: true })
  width: number;

  @Prop({ required: true })
  height: number;

  @Prop({ required: true })
  aspect: number;

  @Prop({ required: true })
  bytes: number;

  @Prop({ type: Object, default: {} })
  variants: MediaVariants;

  @Prop({ default: "" })
  blurDataURL: string;

  @Prop({ default: "#1C1917" })
  dominantColor: string;

  @Prop({ default: "" })
  alt: string;

  @Prop({ default: "" })
  credit: string;

  @Prop({ type: Object, default: {} })
  exif: PhotoExif;

  @Prop({ default: false })
  isPlaceholder: boolean;

  @Prop({ type: Types.ObjectId, ref: "Photo", default: null })
  photo?: Types.ObjectId | null;
}

export const MediaAssetSchema = SchemaFactory.createForClass(MediaAsset);

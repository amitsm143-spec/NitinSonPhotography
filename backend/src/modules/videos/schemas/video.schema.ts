import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { VideoProvider } from "../../../common/enums";

export type VideoDocument = HydratedDocument<Video>;

@Schema({ timestamps: true, collection: "videos" })
export class Video {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, unique: true, index: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ default: "Documentary" })
  category: string;

  @Prop({ type: String, enum: Object.values(VideoProvider), default: VideoProvider.YouTube })
  provider: VideoProvider;

  @Prop({ default: "" })
  url: string;

  @Prop({ default: "" })
  filePath: string;

  @Prop({ type: Types.ObjectId, ref: "MediaAsset", default: null })
  posterAsset?: Types.ObjectId | null;

  @Prop({ default: "" })
  description: string;

  @Prop({ default: "" })
  duration: string;

  @Prop({ default: 0 })
  order: number;

  @Prop({ default: true, index: true })
  published: boolean;

  @Prop({ default: false })
  isPlaceholder: boolean;
}

export const VideoSchema = SchemaFactory.createForClass(Video);

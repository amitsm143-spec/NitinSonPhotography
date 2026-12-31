import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type BioProfileDocument = HydratedDocument<BioProfile>;

export interface BioCause {
  title: string;
  description: string;
}

export interface BioTimelineItem {
  period: string;
  title: string;
  description: string;
}

export interface BioExhibition {
  year: number;
  title: string;
  venue: string;
  location: string;
}

export interface BioPress {
  year: number;
  outlet: string;
  title: string;
}

export interface BioAward {
  year: number;
  title: string;
  organisation: string;
}

export interface BioPublication {
  year: number;
  title: string;
  publisher: string;
}

@Schema({ timestamps: true, collection: "bioprofiles" })
export class BioProfile {
  @Prop({ default: "bio", unique: true })
  key: string;

  @Prop({ type: Types.ObjectId, ref: "MediaAsset", default: null })
  portraitAsset?: Types.ObjectId | null;

  @Prop({ default: "" })
  headline: string;

  @Prop({ default: "" })
  intro: string;

  @Prop({ default: "" })
  narrative: string;

  @Prop({ default: "" })
  quote: string;

  @Prop({ default: "" })
  approach: string;

  @Prop({ type: [Object], default: [] })
  socialCauses: BioCause[];

  @Prop({ type: [Object], default: [] })
  timeline: BioTimelineItem[];

  @Prop({ type: [Object], default: [] })
  exhibitions: BioExhibition[];

  @Prop({ type: [Object], default: [] })
  press: BioPress[];

  @Prop({ type: [Object], default: [] })
  awards: BioAward[];

  @Prop({ type: [Object], default: [] })
  publishedWorks: BioPublication[];

  @Prop({ default: false })
  isPlaceholder: boolean;
}

export const BioProfileSchema = SchemaFactory.createForClass(BioProfile);

import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type SiteSettingsDocument = HydratedDocument<SiteSettings>;

export interface SmtpSettings {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  encryptedPass: string;
  fromEmail: string;
  fromName: string;
}

@Schema({ _id: false })
export class HomeSlide {
  @Prop({ type: Types.ObjectId, ref: "MediaAsset", default: null })
  asset?: Types.ObjectId | null;

  @Prop({ default: "" })
  caption: string;
}

export const HomeSlideSchema = SchemaFactory.createForClass(HomeSlide);

@Schema({ timestamps: true, collection: "sitesettings" })
export class SiteSettings {
  @Prop({ default: "site", unique: true })
  key: string;

  @Prop({ default: "Nitin Sonawane Photography" })
  studioName: string;

  @Prop({ default: "Photojournalism, documentary essays and the archive of Dr. Nitin Sonawane." })
  tagline: string;

  @Prop({ default: "" })
  contactEmail: string;

  @Prop({ default: "" })
  phone: string;

  @Prop({ default: "" })
  whatsapp: string;

  @Prop({ default: false })
  whatsappEnabled: boolean;

  @Prop({ default: "Pune, Maharashtra, India" })
  city: string;

  @Prop({ default: true })
  imageProtection: boolean;

  @Prop({ type: Types.ObjectId, ref: "MediaAsset", default: null })
  logoAsset?: Types.ObjectId | null;

  @Prop({ default: "" })
  logoAlt: string;

  @Prop({ type: [HomeSlideSchema], default: [] })
  slider: HomeSlide[];

  @Prop({ type: Object, default: {} })
  socials: {
    instagram?: string;
    linkedin?: string;
    x?: string;
    facebook?: string;
    youtube?: string;
  };

  @Prop({ type: Object, default: {} })
  smtp: SmtpSettings;

  @Prop({ default: "" })
  seoTitle: string;

  @Prop({ default: "" })
  seoDescription: string;

  @Prop({ default: "" })
  ogImage: string;
}

export const SiteSettingsSchema = SchemaFactory.createForClass(SiteSettings);

import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { INQUIRY_TYPES, InquiryStatus, InquiryType } from "../../../common/enums";

export type InquiryDocument = HydratedDocument<Inquiry>;

@Schema({ timestamps: true, collection: "inquiries" })
export class Inquiry {
  @Prop({ required: true, trim: true, maxlength: 120 })
  name: string;

  @Prop({ default: "", trim: true, maxlength: 160 })
  organization: string;

  @Prop({ required: true, trim: true, lowercase: true, maxlength: 160 })
  email: string;

  @Prop({ default: "", trim: true, maxlength: 40 })
  phone: string;

  @Prop({ type: String, enum: INQUIRY_TYPES, default: "Other" })
  type: InquiryType;

  @Prop({ default: "", maxlength: 160 })
  timeline: string;

  @Prop({ required: true, maxlength: 6000 })
  message: string;

  @Prop({ type: String, enum: InquiryStatus, default: InquiryStatus.New, index: true })
  status: InquiryStatus;

  @Prop({ default: "" })
  adminNotes: string;

  @Prop({ default: "" })
  source: string;

  @Prop({ default: "" })
  photoSlug: string;

  @Prop({ default: "" })
  ipHash: string;

  @Prop({ default: "" })
  userAgent: string;

  @Prop({ default: "" })
  autoReplyStatus: string;
}

export const InquirySchema = SchemaFactory.createForClass(Inquiry);
InquirySchema.index({ createdAt: -1 });

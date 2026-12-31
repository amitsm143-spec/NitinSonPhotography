import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type AutoReplyDocument = HydratedDocument<AutoReply>;

@Schema({ timestamps: true, collection: "autoreplies" })
export class AutoReply {
  @Prop({ required: true, trim: true })
  name: string;

  /** "all" or a specific inquiry type */
  @Prop({ default: "all", index: true })
  inquiryType: string;

  @Prop({ required: true })
  subject: string;

  @Prop({ required: true })
  bodyHtml: string;

  @Prop({ default: true })
  active: boolean;
}

export const AutoReplySchema = SchemaFactory.createForClass(AutoReply);

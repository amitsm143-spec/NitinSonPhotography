import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { InquiriesService } from "./inquiries.service";
import { InquiriesController } from "./inquiries.controller";
import { Inquiry, InquirySchema } from "./schemas/inquiry.schema";
import { AutoRepliesModule } from "../auto-replies/auto-replies.module";
import { SettingsModule } from "../settings/settings.module";
import { MailModule } from "../mail/mail.module";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Inquiry.name, schema: InquirySchema }]),
    AutoRepliesModule,
    SettingsModule,
    MailModule,
  ],
  controllers: [InquiriesController],
  providers: [InquiriesService],
  exports: [InquiriesService],
})
export class InquiriesModule {}

import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { AutoRepliesService } from "./auto-replies.service";
import { AutoRepliesController } from "./auto-replies.controller";
import { AutoReply, AutoReplySchema } from "./schemas/auto-reply.schema";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: AutoReply.name, schema: AutoReplySchema }]),
  ],
  controllers: [AutoRepliesController],
  providers: [AutoRepliesService],
  exports: [AutoRepliesService],
})
export class AutoRepliesModule {}

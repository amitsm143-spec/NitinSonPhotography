import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { BtsService } from "./bts.service";
import { BtsController } from "./bts.controller";
import { BtsPost, BtsPostSchema } from "./schemas/bts-post.schema";
import { RevalidateModule } from "../revalidate/revalidate.module";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: BtsPost.name, schema: BtsPostSchema }]),
    RevalidateModule,
  ],
  controllers: [BtsController],
  providers: [BtsService],
})
export class BtsModule {}

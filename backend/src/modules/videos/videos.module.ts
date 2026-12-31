import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { VideosService } from "./videos.service";
import { VideosController } from "./videos.controller";
import { Video, VideoSchema } from "./schemas/video.schema";
import { RevalidateModule } from "../revalidate/revalidate.module";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Video.name, schema: VideoSchema }]),
    RevalidateModule,
  ],
  controllers: [VideosController],
  providers: [VideosService],
})
export class VideosModule {}

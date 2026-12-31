import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { BioService } from "./bio.service";
import { BioController } from "./bio.controller";
import { BioProfile, BioProfileSchema } from "./schemas/bio-profile.schema";
import { RevalidateModule } from "../revalidate/revalidate.module";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: BioProfile.name, schema: BioProfileSchema }]),
    RevalidateModule,
  ],
  controllers: [BioController],
  providers: [BioService],
})
export class BioModule {}

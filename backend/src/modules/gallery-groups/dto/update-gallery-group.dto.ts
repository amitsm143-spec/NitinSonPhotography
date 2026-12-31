import { PartialType } from "@nestjs/swagger";
import { CreateGalleryGroupDto } from "./create-gallery-group.dto";

export class UpdateGalleryGroupDto extends PartialType(CreateGalleryGroupDto) {}

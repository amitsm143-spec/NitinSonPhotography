import { PartialType } from "@nestjs/swagger";
import { CreateBtsDto } from "./create-bts.dto";

export class UpdateBtsDto extends PartialType(CreateBtsDto) {}

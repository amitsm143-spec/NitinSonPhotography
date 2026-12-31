import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";
import { InquiryStatus } from "../../../common/enums";

export class UpdateInquiryDto {
  @IsOptional()
  @IsEnum(InquiryStatus)
  status?: InquiryStatus;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  adminNotes?: string;
}

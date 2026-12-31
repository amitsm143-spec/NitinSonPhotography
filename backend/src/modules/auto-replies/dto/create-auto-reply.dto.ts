import { IsBoolean, IsIn, IsOptional, IsString, MaxLength } from "class-validator";
import { INQUIRY_TYPES } from "../../../common/enums";

export class CreateAutoReplyDto {
  @IsString() @MaxLength(120) name: string;

  @IsOptional()
  @IsIn(["all", ...INQUIRY_TYPES])
  inquiryType?: string;

  @IsString() @MaxLength(240) subject: string;

  @IsString() bodyHtml: string;

  @IsOptional() @IsBoolean() active?: boolean;
}

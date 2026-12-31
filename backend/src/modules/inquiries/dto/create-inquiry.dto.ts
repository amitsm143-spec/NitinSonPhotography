import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";
import { INQUIRY_TYPES, InquiryType } from "../../../common/enums";

export class CreateInquiryDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  organization?: string;

  @IsEmail()
  @MaxLength(160)
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  phone?: string;

  @IsOptional()
  @IsIn(INQUIRY_TYPES as unknown as string[])
  type?: InquiryType;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  timeline?: string;

  @IsString()
  @MinLength(10)
  @MaxLength(6000)
  message: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  source?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  photoSlug?: string;

  /** Honeypot — must stay empty. */
  @IsOptional()
  @IsString()
  website?: string;

  @IsOptional()
  @IsBoolean()
  consent?: boolean;
}

import { Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsInt,
  IsMongoId,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  MaxLength,
  ValidateNested,
} from "class-validator";

export class SmtpDto {
  @IsOptional() @IsString() host?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(65535) port?: number;
  @IsOptional() @IsBoolean() secure?: boolean;
  @IsOptional() @IsString() user?: string;
  @IsOptional() @IsString() fromEmail?: string;
  @IsOptional() @IsString() fromName?: string;
  /** Write-only. Never returned by the API. */
  @IsOptional() @IsString() password?: string;
  @IsOptional() @IsBoolean() clearPassword?: boolean;
}

export class HomeSlideDto {
  @IsOptional() @IsMongoId() asset?: string | null;
  @IsOptional() @IsString() @MaxLength(200) caption?: string;
}

export class UpdateSettingsDto {
  @IsOptional() @IsString() @MaxLength(160) studioName?: string;
  @IsOptional() @IsString() @MaxLength(300) tagline?: string;
  @IsOptional() @IsEmail() contactEmail?: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsOptional() @IsString() @MaxLength(40) whatsapp?: string;
  @IsOptional() @IsBoolean() whatsappEnabled?: boolean;
  @IsOptional() @IsString() @MaxLength(160) city?: string;
  @IsOptional() @IsBoolean() imageProtection?: boolean;
  @IsOptional() @IsMongoId() logoAsset?: string | null;
  @IsOptional() @IsString() @MaxLength(160) logoAlt?: string;
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HomeSlideDto)
  slider?: HomeSlideDto[];
  @IsOptional() @IsObject() socials?: Record<string, string>;
  @IsOptional() @IsObject() smtp?: SmtpDto;
  @IsOptional() @IsString() @MaxLength(200) seoTitle?: string;
  @IsOptional() @IsString() @MaxLength(400) seoDescription?: string;
  @IsOptional() @IsString() ogImage?: string;
}

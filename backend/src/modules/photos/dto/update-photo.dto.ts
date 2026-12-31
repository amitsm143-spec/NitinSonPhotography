import { Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsMongoId,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";
import { PhotoStatus } from "../../../common/enums";

export class UpdatePhotoDto {
  @IsOptional() @IsString() @MaxLength(240) title?: string;
  @IsOptional() @IsString() @MaxLength(120) slug?: string;
  @IsOptional() @IsMongoId() category?: string;
  @IsOptional() @IsString() @MaxLength(600) caption?: string;
  @IsOptional() @IsString() story?: string;
  @IsOptional() @IsString() @MaxLength(160) location?: string;
  @IsOptional() @Type(() => Number) @IsInt() year?: number;
  @IsOptional() @IsString() publishedMedium?: string;
  @IsOptional() @IsString() @MaxLength(200) publication?: string;
  @IsOptional() @IsString() credits?: string;
  @IsOptional() @IsObject() camera?: Record<string, string>;
  @IsOptional() @IsObject() printEdition?: Record<string, unknown>;
  @IsOptional() @IsArray() @IsString({ each: true }) tags?: string[];
  @IsOptional() @IsBoolean() isFeatured?: boolean;
  @IsOptional() @IsEnum(PhotoStatus) status?: PhotoStatus;
  @IsOptional() @Type(() => Number) @IsInt() order?: number;
  @IsOptional() @IsString() alt?: string;
  @IsOptional() @IsBoolean() isPlaceholder?: boolean;
}

import { IsArray, IsBoolean, IsMongoId, IsOptional, IsString } from "class-validator";

export class UpdateBioDto {
  @IsOptional() @IsMongoId() portraitAssetId?: string;
  @IsOptional() @IsString() headline?: string;
  @IsOptional() @IsString() intro?: string;
  @IsOptional() @IsString() narrative?: string;
  @IsOptional() @IsString() quote?: string;
  @IsOptional() @IsString() approach?: string;
  @IsOptional() @IsArray() socialCauses?: Record<string, string>[];
  @IsOptional() @IsArray() timeline?: Record<string, string>[];
  @IsOptional() @IsArray() exhibitions?: Record<string, unknown>[];
  @IsOptional() @IsArray() press?: Record<string, unknown>[];
  @IsOptional() @IsArray() awards?: Record<string, unknown>[];
  @IsOptional() @IsArray() publishedWorks?: Record<string, unknown>[];
  @IsOptional() @IsBoolean() isPlaceholder?: boolean;
}

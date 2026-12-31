import { Type } from "class-transformer";
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsMongoId,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";
import { VideoProvider } from "../../../common/enums";

export class CreateVideoDto {
  @IsString() @MaxLength(200) title: string;
  @IsOptional() @IsString() @MaxLength(120) slug?: string;
  @IsOptional() @IsString() @MaxLength(80) category?: string;
  @IsOptional() @IsEnum(VideoProvider) provider?: VideoProvider;
  @IsOptional() @IsString() url?: string;
  @IsOptional() @IsString() filePath?: string;
  @IsOptional() @IsMongoId() posterAssetId?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() @MaxLength(20) duration?: string;
  @IsOptional() @Type(() => Number) @IsInt() order?: number;
  @IsOptional() @IsBoolean() published?: boolean;
  @IsOptional() @IsBoolean() isPlaceholder?: boolean;
}

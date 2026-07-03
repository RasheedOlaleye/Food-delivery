import { IsString, IsInt, IsOptional, IsArray, Min } from 'class-validator';

export class AddToCartDto {
  @IsString()
  menuItemId: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;

  @IsOptional()
  @IsString()
  instructions?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  selectedAddons?: string[];
}
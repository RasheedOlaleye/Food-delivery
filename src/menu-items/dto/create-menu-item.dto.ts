import { IsString, IsNumber, IsArray, IsOptional, IsBoolean, IsIn, Min } from 'class-validator';

export class CreateMenuItemDto {
  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsString()
  image: string;

  @IsString()
  prepTime: string;

  @IsString()
  categoryId: string;

  @IsArray()
  @IsString({ each: true })
  ingredients: string[];

  @IsOptional()
  @IsBoolean()
  isPopular?: boolean;

  @IsOptional()
  @IsString()
  restaurant?: string;

  @IsOptional()
  @IsIn(['Active', 'Sold_Out'])
  status?: 'Active' | 'Sold_Out';
}
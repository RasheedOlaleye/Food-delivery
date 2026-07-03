import { IsOptional, IsString, IsIn } from 'class-validator';

export class QueryMenuItemsDto {
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(['popular', 'price_asc', 'price_desc', 'rating'])
  sort?: string;
}
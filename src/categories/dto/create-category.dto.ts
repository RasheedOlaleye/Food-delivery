import { IsString } from 'class-validator';

export class CreateCategoryDto {
  @IsString()
  id: string; // e.g. "burgers"

  @IsString()
  name: string;

  @IsString()
  image: string;
}
import { IsString, IsNumber, IsIn, IsOptional, Min } from 'class-validator';

export class CreateCouponDto {
  @IsString()
  code: string; // e.g. "GOLDEN"

  @IsIn(['PERCENT', 'FIXED'])
  type: 'PERCENT' | 'FIXED';

  @IsNumber()
  @Min(0)
  value: number; // 15 for 15% (if PERCENT) or 10 for $10 (if FIXED)

  @IsOptional()
  @IsNumber()
  @Min(0)
  minSubtotal?: number;
}
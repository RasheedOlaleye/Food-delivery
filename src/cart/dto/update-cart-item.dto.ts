import { IsInt } from 'class-validator';

export class UpdateCartItemDto {
  @IsInt()
  delta: number; // +1 or -1, matches CartDrawer.tsx's onUpdateQuantity(id, delta)
}
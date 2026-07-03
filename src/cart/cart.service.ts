import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SettingsService } from '../settings/settings.service';
import { CouponsService } from '../coupons/coupons.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartService {
  constructor(
    private prisma: PrismaService,
    private settingsService: SettingsService,
    private couponsService: CouponsService,
  ) {}

  async getCart(userId: string) {
    const items = await this.prisma.cartItem.findMany({
      where: { userId },
      include: { menuItem: true },
      orderBy: { createdAt: 'asc' },
    });
    return this.buildCartResponse(userId, items);
  }

  async addItem(userId: string, dto: AddToCartDto) {
    const menuItem = await this.prisma.menuItem.findUnique({ where: { id: dto.menuItemId } });
    if (!menuItem) throw new NotFoundException('Menu item not found');

    const existing = await this.prisma.cartItem.findFirst({
      where: { userId, menuItemId: dto.menuItemId, instructions: dto.instructions ?? null },
    });

    if (existing) {
      await this.prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + (dto.quantity ?? 1) },
      });
    } else {
      await this.prisma.cartItem.create({
        data: {
          userId,
          menuItemId: dto.menuItemId,
          quantity: dto.quantity ?? 1,
          instructions: dto.instructions,
          selectedAddons: dto.selectedAddons ?? [],
        },
      });
    }

    return this.getCart(userId);
  }

  async updateQuantity(userId: string, cartItemId: string, dto: UpdateCartItemDto) {
    const item = await this.prisma.cartItem.findUnique({ where: { id: cartItemId } });
    if (!item) throw new NotFoundException('Cart item not found');
    if (item.userId !== userId) throw new ForbiddenException();

    const newQuantity = item.quantity + dto.delta;

    if (newQuantity <= 0) {
      await this.prisma.cartItem.delete({ where: { id: cartItemId } });
    } else {
      await this.prisma.cartItem.update({ where: { id: cartItemId }, data: { quantity: newQuantity } });
    }

    return this.getCart(userId);
  }

  async removeItem(userId: string, cartItemId: string) {
    const item = await this.prisma.cartItem.findUnique({ where: { id: cartItemId } });
    if (!item) throw new NotFoundException('Cart item not found');
    if (item.userId !== userId) throw new ForbiddenException();

    await this.prisma.cartItem.delete({ where: { id: cartItemId } });
    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    await this.prisma.cartItem.deleteMany({ where: { userId } });
    await this.prisma.appliedCoupon.deleteMany({ where: { userId } });
    return this.getCart(userId);
  }

  // Called by CartDrawer.tsx's "Apply" button
  async applyCoupon(userId: string, code: string) {
    const items = await this.prisma.cartItem.findMany({ where: { userId }, include: { menuItem: true } });
    const subtotal = items.reduce((sum, item) => sum + Number(item.menuItem.price) * item.quantity, 0);

    // Validates the code AND checks minSubtotal — throws BadRequestException if invalid
    await this.couponsService.validateAndCalculate(code, subtotal);

    await this.prisma.appliedCoupon.upsert({
      where: { userId },
      update: { code: code.trim().toUpperCase() },
      create: { userId, code: code.trim().toUpperCase() },
    });

    return this.getCart(userId);
  }

  async removeCoupon(userId: string) {
    await this.prisma.appliedCoupon.deleteMany({ where: { userId } });
    return this.getCart(userId);
  }

  async buildCartResponse(
    userId: string,
    items: Array<{ id: string; quantity: number; instructions: string | null; selectedAddons: string[]; menuItem: any }>,
  ) {
    const { taxRate, freeDeliveryThreshold, standardDeliveryFee } = await this.settingsService.get();

    const subtotal = items.reduce((sum, item) => sum + Number(item.menuItem.price) * item.quantity, 0);

    let discount = 0;
    let appliedCode: string | null = null;

    const applied = await this.prisma.appliedCoupon.findUnique({ where: { userId } });
    if (applied) {
      try {
        const result = await this.couponsService.validateAndCalculate(applied.code, subtotal);
        discount = result.discount;
        appliedCode = result.code;
      } catch {
        // Coupon became invalid (e.g. subtotal dropped below minimum after removing items) — silently drop it
        await this.prisma.appliedCoupon.deleteMany({ where: { userId } });
      }
    }

    const tax = subtotal * taxRate;
    const deliveryFee = subtotal > freeDeliveryThreshold ? 0 : standardDeliveryFee;
    const total = Math.max(0, subtotal + deliveryFee + tax - discount);

    return {
      items,
      itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: Number(subtotal.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      deliveryFee: Number(deliveryFee.toFixed(2)),
      appliedCoupon: appliedCode,
      discount: Number(discount.toFixed(2)),
      total: Number(total.toFixed(2)),
    };
  }
}
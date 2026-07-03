import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';

@Injectable()
export class CouponsService {
  constructor(private prisma: PrismaService) {}

  // Admin: list all coupons
  async findAll() {
    return this.prisma.coupon.findMany();
  }

  async create(dto: CreateCouponDto) {
    const code = dto.code.trim().toUpperCase();
    const existing = await this.prisma.coupon.findUnique({ where: { code } });
    if (existing) throw new ConflictException('Coupon code already exists');

    return this.prisma.coupon.create({
      data: { ...dto, code },
    });
  }

  async update(code: string, dto: UpdateCouponDto) {
    const coupon = await this.prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
    if (!coupon) throw new NotFoundException('Coupon not found');

    return this.prisma.coupon.update({
      where: { code: code.toUpperCase() },
      data: dto,
    });
  }

  async remove(code: string) {
    const coupon = await this.prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
    if (!coupon) throw new NotFoundException('Coupon not found');

    await this.prisma.coupon.delete({ where: { code: code.toUpperCase() } });
    return { deleted: true };
  }

  // Used by Cart/Checkout — validates a code against a given subtotal and returns the discount
  async validateAndCalculate(code: string, subtotal: number) {
    const coupon = await this.prisma.coupon.findUnique({ where: { code: code.trim().toUpperCase() } });

    if (!coupon || !coupon.active) {
      throw new BadRequestException('Invalid coupon code.');
    }

    const minSubtotal = coupon.minSubtotal ? Number(coupon.minSubtotal) : 0;
    if (subtotal < minSubtotal) {
      throw new BadRequestException(
        `${coupon.code} requires a minimum subtotal of $${minSubtotal.toFixed(2)}`,
      );
    }

    let discount: number;
    if (coupon.type === 'PERCENT') {
      discount = subtotal * (Number(coupon.value) / 100);
    } else {
      discount = Number(coupon.value);
    }

    // Never let discount exceed the subtotal
    discount = Math.min(discount, subtotal);

    return {
      code: coupon.code,
      type: coupon.type,
      value: Number(coupon.value),
      discount: Number(discount.toFixed(2)),
    };
  }
}
import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';
import { QueryMenuItemsDto } from './dto/query-menu-items.dto';

@Injectable()
export class MenuItemsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryMenuItemsDto) {
    const where: Prisma.MenuItemWhereInput = {};

    if (query.category) {
      where.categoryId = query.category;
    }
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
        { restaurant: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    let orderBy: Prisma.MenuItemOrderByWithRelationInput = { createdAt: 'desc' };
    if (query.sort === 'price_asc') orderBy = { price: 'asc' };
    if (query.sort === 'price_desc') orderBy = { price: 'desc' };
    if (query.sort === 'rating') orderBy = { rating: 'desc' };
    if (query.sort === 'popular') orderBy = { isPopular: 'desc' };

    return this.prisma.menuItem.findMany({
      where,
      orderBy,
      include: { category: true },
    });
  }

  async findPopular() {
    return this.prisma.menuItem.findMany({
      where: { isPopular: true },
      include: { category: true },
      take: 8,
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.menuItem.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!item) throw new NotFoundException('Menu item not found');
    return item;
  }

  async create(dto: CreateMenuItemDto) {
    return this.prisma.menuItem.create({
      data: {
        ...dto,
        status: (dto.status as any) ?? 'Active',
      },
    });
  }

  async update(id: string, dto: UpdateMenuItemDto) {
    await this.findOne(id);
    return this.prisma.menuItem.update({
      where: { id },
      data: dto as any,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.menuItem.delete({ where: { id } });
    return { deleted: true };
  }
}
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async get() {
    const settings = await this.prisma.settings.upsert({
      where: { id: 1 },
      update: {},
      create: { id: 1 },
    });
    return {
      taxRate: Number(settings.taxRate),
      freeDeliveryThreshold: Number(settings.freeDeliveryThreshold),
      standardDeliveryFee: Number(settings.standardDeliveryFee),
    };
  }

  async update(dto: UpdateSettingsDto) {
    const settings = await this.prisma.settings.upsert({
      where: { id: 1 },
      update: dto,
      create: { id: 1, ...dto },
    });
    return {
      taxRate: Number(settings.taxRate),
      freeDeliveryThreshold: Number(settings.freeDeliveryThreshold),
      standardDeliveryFee: Number(settings.standardDeliveryFee),
    };
  }
}
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AnalyticsService } from './analytics.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('analytics')
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  // Stat cards: revenue, orders, AOV, active users (with deltas)
  @Get('overview')
  getOverview(@Query('days') days?: string) {
    return this.analyticsService.getOverview(days ? Number(days) : 30);
  }

  // Revenue-over-time chart
  @Get('revenue-timeseries')
  getRevenueTimeSeries(@Query('days') days?: string) {
    return this.analyticsService.getRevenueTimeSeries(days ? Number(days) : 30);
  }

  // Orders-by-status breakdown
  @Get('orders-by-status')
  getOrdersByStatus() {
    return this.analyticsService.getOrdersByStatus();
  }

  // Top-selling menu items
  @Get('top-items')
  getTopMenuItems(@Query('limit') limit?: string) {
    return this.analyticsService.getTopMenuItems(limit ? Number(limit) : 5);
  }
}
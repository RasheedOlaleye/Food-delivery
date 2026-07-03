import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  private percentChange(current: number, previous: number): number {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Number((((current - previous) / previous) * 100).toFixed(1));
  }

  async getOverview(days = 30) {
    const now = new Date();
    const periodStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const previousPeriodStart = new Date(periodStart.getTime() - days * 24 * 60 * 60 * 1000);

    // Exclude cancelled orders from revenue/order counts
    const [currentOrders, previousOrders, currentUsers, previousUsers] = await Promise.all([
      this.prisma.order.findMany({
        where: { createdAt: { gte: periodStart }, status: { not: 'cancelled' } },
        select: { total: true },
      }),
      this.prisma.order.findMany({
        where: {
          createdAt: { gte: previousPeriodStart, lt: periodStart },
          status: { not: 'cancelled' },
        },
        select: { total: true },
      }),
      this.prisma.user.count({ where: { createdAt: { gte: periodStart } } }),
      this.prisma.user.count({ where: { createdAt: { gte: previousPeriodStart, lt: periodStart } } }),
    ]);

    const currentRevenue = currentOrders.reduce((sum, o) => sum + Number(o.total), 0);
    const previousRevenue = previousOrders.reduce((sum, o) => sum + Number(o.total), 0);

    const currentAvgOrder = currentOrders.length > 0 ? currentRevenue / currentOrders.length : 0;
    const previousAvgOrder = previousOrders.length > 0 ? previousRevenue / previousOrders.length : 0;

    return {
      totalRevenue: Number(currentRevenue.toFixed(2)),
      revenueDelta: this.percentChange(currentRevenue, previousRevenue),
      totalOrders: currentOrders.length,
      ordersDelta: this.percentChange(currentOrders.length, previousOrders.length),
      avgOrderValue: Number(currentAvgOrder.toFixed(2)),
      valueDelta: this.percentChange(currentAvgOrder, previousAvgOrder),
      activeUsers: currentUsers,
      usersDelta: this.percentChange(currentUsers, previousUsers),
    };
  }

  // For revenue-over-time chart (line/bar chart in AdminDashboard.tsx)
  async getRevenueTimeSeries(days = 30) {
    const periodStart = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const orders = await this.prisma.order.findMany({
      where: { createdAt: { gte: periodStart }, status: { not: 'cancelled' } },
      select: { total: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    // Group by day (YYYY-MM-DD)
    const grouped = new Map<string, number>();
    for (const order of orders) {
      const day = order.createdAt.toISOString().slice(0, 10);
      grouped.set(day, (grouped.get(day) ?? 0) + Number(order.total));
    }

    return Array.from(grouped.entries()).map(([date, revenue]) => ({
      date,
      revenue: Number(revenue.toFixed(2)),
    }));
  }

  // For "orders by status" breakdown (pie/donut chart)
  async getOrdersByStatus() {
    const statuses = ['pending', 'kitchen', 'shipping', 'delivered', 'cancelled'] as const;

    const counts = await Promise.all(
      statuses.map((status) => this.prisma.order.count({ where: { status } })),
    );

    return statuses.map((status, i) => ({ status, count: counts[i] }));
  }

  // For "top selling items" table
  async getTopMenuItems(limit = 5) {
    const grouped = await this.prisma.orderItem.groupBy({
      by: ['menuItemId', 'name'],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: limit,
    });

    return grouped.map((g) => ({
      menuItemId: g.menuItemId,
      name: g.name,
      totalSold: g._sum.quantity ?? 0,
    }));
  }
}
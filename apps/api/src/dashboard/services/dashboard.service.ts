import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { DashboardFilterDto } from '../dto/dashboard-filter.dto';
import {
  buildDateRange,
  JwtUser,
  resolveClubScope,
  safeNumber,
} from '../helpers/stats.helper';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  // -------------------------
  // 1. CLUB SUMMARY
  // -------------------------
  async getClubSummary(user: JwtUser, filter: DashboardFilterDto) {
    const clubId = resolveClubScope(user, filter);
    const teamWhere = {
      ...(clubId ? { clubId } : {}),
      ...(filter.seasonId ? { seasonId: filter.seasonId } : {}),
      ...(filter.teamId ? { id: filter.teamId } : {}),
    };

    const [teams, players, staff, injuries] = await Promise.all([
      this.prisma.team.count({ where: teamWhere }),

      this.prisma.player.count({
        where: {
          team: teamWhere,
        },
      }),

      this.prisma.staff.count({
        where: {
          team: teamWhere,
        },
      }),

      this.prisma.injury.count({
        where: {
          status: 'ACTIVE',
          player: {
            team: teamWhere,
          },
        },
      }),
    ]);

    return {
      teams,
      players,
      staff,
      activeInjuries: injuries,
    };
  }

  // -------------------------
  // 2. FINANCE SUMMARY
  // -------------------------
  async getFinancialSummary(user: JwtUser, filter: DashboardFilterDto) {
    const clubId = resolveClubScope(user, filter);
    const dateRange = buildDateRange(filter.startDate, filter.endDate);

    const incomeWhere = {
      ...(clubId ? { clubId } : {}),
      ...(dateRange ? { incomeDate: dateRange } : {}),
    };

    const expenseWhere = {
      ...(clubId ? { clubId } : {}),
      ...(dateRange ? { expenseDate: dateRange } : {}),
    };

    const [income, expense] = await Promise.all([
      this.prisma.income.aggregate({
        where: incomeWhere,
        _sum: { amount: true },
      }),

      this.prisma.expense.aggregate({
        where: expenseWhere,
        _sum: { amount: true },
      }),
    ]);

    const totalIncome = safeNumber(income._sum.amount);
    const totalExpense = safeNumber(expense._sum.amount);

    return {
      totalIncome,
      totalExpense,
      net: totalIncome - totalExpense,
    };
  }

  // -------------------------
  // 3. PLAYER ANALYTICS (SIMPLE VERSION)
  // -------------------------
  async getPlayerAnalytics(user: JwtUser, filter: DashboardFilterDto) {
    const clubId = resolveClubScope(user, filter);
    const limit = filter.limit ?? 5;

    const players = await this.prisma.player.findMany({
      where: {
        team: {
          ...(clubId ? { clubId } : {}),
          ...(filter.seasonId ? { seasonId: filter.seasonId } : {}),
          ...(filter.teamId ? { id: filter.teamId } : {}),
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
      take: limit,
    });

    return players.map(p => ({
      id: p.id,
      fullName: `${p.firstName} ${p.lastName}`,
    }));
  }
}

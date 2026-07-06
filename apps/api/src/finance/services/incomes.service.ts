import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import type { AuthenticatedUser } from '../../auth/types/authenticated-user.type';
import { CreateIncomeDto } from '../dto/create-income.dto';
import { QueryIncomeDto } from '../dto/query-income.dto';
import { UpdateIncomeDto } from '../dto/update-income.dto';

@Injectable()
export class IncomeService {
  constructor(private readonly prisma: PrismaService) {}

  private getClubId(user: AuthenticatedUser) {
    if (!user.clubId) {
      throw new ForbiddenException('User is not assigned to a club');
    }

    return user.clubId;
  }

  private buildDateRange(query: QueryIncomeDto): Prisma.DateTimeFilter | undefined {
    if (!query.fromDate && !query.toDate) {
      return undefined;
    }

    return {
      ...(query.fromDate ? { gte: new Date(query.fromDate) } : {}),
      ...(query.toDate ? { lte: new Date(query.toDate) } : {}),
    };
  }

  private async findAccessibleIncome(id: string, user: AuthenticatedUser) {
    const clubId = this.getClubId(user);

    const income = await this.prisma.income.findFirst({
      where: {
        id,
        clubId,
      },
    });

    if (!income) {
      throw new NotFoundException(`Income with id ${id} not found`);
    }

    return income;
  }

  create(dto: CreateIncomeDto, user: AuthenticatedUser) {
    const clubId = this.getClubId(user);

    return this.prisma.income.create({
      data: {
        clubId,
        title: dto.title,
        description: dto.description,
        amount: dto.amount,
        category: dto.category,
        incomeDate: new Date(dto.incomeDate),
        createdBy: user.userId,
      },
    });
  }

  async findAll(query: QueryIncomeDto, user: AuthenticatedUser) {
    const clubId = this.getClubId(user);
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const dateRange = this.buildDateRange(query);

    const where: Prisma.IncomeWhereInput = {
      clubId,
      ...(query.category ? { category: query.category } : {}),
      ...(dateRange ? { incomeDate: dateRange } : {}),
    };

    const [data, total] = await Promise.all([
      this.prisma.income.findMany({
        where,
        orderBy: { incomeDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.income.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  findOne(id: string, user: AuthenticatedUser) {
    return this.findAccessibleIncome(id, user);
  }

  async update(
    id: string,
    dto: UpdateIncomeDto,
    user: AuthenticatedUser,
  ) {
    await this.findAccessibleIncome(id, user);

    return this.prisma.income.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && {
          description: dto.description,
        }),
        ...(dto.amount !== undefined && { amount: dto.amount }),
        ...(dto.category !== undefined && { category: dto.category }),
        ...(dto.incomeDate !== undefined && {
          incomeDate: new Date(dto.incomeDate),
        }),
      },
    });
  }

  async remove(
    id: string,
    user: AuthenticatedUser,
  ) {
    await this.findAccessibleIncome(id, user);

    await this.prisma.income.delete({
      where: { id },
    });

    return {
      id,
      deleted: true,
    };
  }
}

import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import type { AuthenticatedUser } from '../../auth/types/authenticated-user.type';
import { CreateExpenseDto } from '../dto/create-expense.dto';
import { QueryExpenseDto } from '../dto/query-expense.dto';
import { UpdateExpenseDto } from '../dto/update-expense.dto';

@Injectable()
export class ExpensesService {
  constructor(private readonly prisma: PrismaService) {}

  private getClubId(user: AuthenticatedUser) {
    if (!user.clubId) {
      throw new ForbiddenException('User is not assigned to a club');
    }

    return user.clubId;
  }

  private buildDateRange(query: QueryExpenseDto): Prisma.DateTimeFilter | undefined {
    if (!query.fromDate && !query.toDate) {
      return undefined;
    }

    return {
      ...(query.fromDate ? { gte: new Date(query.fromDate) } : {}),
      ...(query.toDate ? { lte: new Date(query.toDate) } : {}),
    };
  }

  private async findAccessibleExpense(id: string, user: AuthenticatedUser) {
    const clubId = this.getClubId(user);

    const expense = await this.prisma.expense.findFirst({
      where: {
        id,
        clubId,
      },
    });

    if (!expense) {
      throw new NotFoundException(`Expense with id ${id} not found`);
    }

    return expense;
  }

  create(dto: CreateExpenseDto, user: AuthenticatedUser) {
    const clubId = this.getClubId(user);

    return this.prisma.expense.create({
      data: {
        clubId,
        title: dto.title,
        description: dto.description,
        amount: dto.amount,
        category: dto.category,
        expenseDate: new Date(dto.expenseDate),
        createdBy: user.userId,
      },
    });
  }

  async findAll(query: QueryExpenseDto, user: AuthenticatedUser) {
    const clubId = this.getClubId(user);
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const dateRange = this.buildDateRange(query);

    const where: Prisma.ExpenseWhereInput = {
      clubId,
      ...(query.category ? { category: query.category } : {}),
      ...(dateRange ? { expenseDate: dateRange } : {}),
    };

    const [data, total] = await Promise.all([
      this.prisma.expense.findMany({
        where,
        orderBy: { expenseDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.expense.count({ where }),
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
    return this.findAccessibleExpense(id, user);
  }

  async update(
    id: string,
    dto: UpdateExpenseDto,
    user: AuthenticatedUser,
  ) {
    await this.findAccessibleExpense(id, user);

    return this.prisma.expense.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && {
          description: dto.description,
        }),
        ...(dto.amount !== undefined && { amount: dto.amount }),
        ...(dto.category !== undefined && { category: dto.category }),
        ...(dto.expenseDate !== undefined && {
          expenseDate: new Date(dto.expenseDate),
        }),
      },
    });
  }

  async remove(
    id: string,
    user: AuthenticatedUser,
  ) {
    await this.findAccessibleExpense(id, user);

    await this.prisma.expense.delete({
      where: { id },
    });

    return {
      id,
      deleted: true,
    };
  }
}

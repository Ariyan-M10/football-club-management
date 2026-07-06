import {
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';

import { TrainingAccessHelper } from '../trainings/helpers/training-access.helper';

import { CreateTrainingDto } from '../trainings/dto/create-training.dto';
import { UpdateTrainingDto } from '../trainings/dto/update-training.dto';
import { TrainingQueryDto } from '../trainings/dto/training-query.dto';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class TrainingsService {
  constructor(private readonly prisma: PrismaService) {}

  private getClubId(user: AuthenticatedUser) {
    if (!user.clubId) {
      throw new ForbiddenException(
        'User is not assigned to a club',
      );
    }

    return user.clubId;
  }

  private buildDateRange(query: TrainingQueryDto) {
    if (!query.fromDate && !query.toDate) {
      return undefined;
    }

    return {
      ...(query.fromDate
        ? { gte: new Date(query.fromDate) }
        : {}),
      ...(query.toDate
        ? { lte: new Date(query.toDate) }
        : {}),
    };
  }

  async create(
    dto: CreateTrainingDto,
    user: AuthenticatedUser,
  ) {
    const clubId = this.getClubId(user);

    return this.prisma.training.create({
      data: {
        clubId,
        title: dto.title,
        description: dto.description,
        date: new Date(dto.date),
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
        location: dto.location,
        notes: dto.notes,
      },
    });
  }

  async findAll(
    query: TrainingQueryDto,
    user: AuthenticatedUser,
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const dateRange = this.buildDateRange(query);

    const where = {
      ...(user.role !== Role.SUPER_ADMIN
        ? { clubId: this.getClubId(user) }
        : {}),
      ...(dateRange ? { date: dateRange } : {}),
    };

    const [data, total] = await Promise.all([
      this.prisma.training.findMany({
        where,
        orderBy: {
          date: 'desc',
        },
        skip: (page - 1) * limit,
        take: limit,
      }),

      this.prisma.training.count({
        where,
      }),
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

  async findOne(
    id: string,
    user: AuthenticatedUser,
  ) {
    if (user.role !== Role.SUPER_ADMIN) {
      await TrainingAccessHelper.assertTrainingAccessible(
        this.prisma,
        id,
        this.getClubId(user),
      );
    }

    return this.prisma.training.findUnique({
      where: { id },
      include: {
        attendances: {
          include: {
            player: true,
          },
        },
      },
    });
  }

  async update(
    id: string,
    dto: UpdateTrainingDto,
    user: AuthenticatedUser,
  ) {
    if (user.role !== Role.SUPER_ADMIN) {
      await TrainingAccessHelper.assertTrainingAccessible(
        this.prisma,
        id,
        this.getClubId(user),
      );
    }

    return this.prisma.training.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && {
          title: dto.title,
        }),

        ...(dto.description !== undefined && {
          description: dto.description,
        }),

        ...(dto.date !== undefined && {
          date: new Date(dto.date),
        }),

        ...(dto.startTime !== undefined && {
          startTime: new Date(dto.startTime),
        }),

        ...(dto.endTime !== undefined && {
          endTime: new Date(dto.endTime),
        }),

        ...(dto.location !== undefined && {
          location: dto.location,
        }),

        ...(dto.notes !== undefined && {
          notes: dto.notes,
        }),
      },
    });
  }

  async remove(
    id: string,
    user: AuthenticatedUser,
  ) {
    if (user.role !== Role.SUPER_ADMIN) {
      await TrainingAccessHelper.assertTrainingAccessible(
        this.prisma,
        id,
        this.getClubId(user),
      );
    }

    await this.prisma.training.delete({
      where: { id },
    });

    return {
      id,
      deleted: true,
    };
  }
}

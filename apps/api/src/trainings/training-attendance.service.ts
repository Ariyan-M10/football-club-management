import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';

import { TrainingAccessHelper } from '../trainings/helpers/training-access.helper';

import { RecordAttendanceDto } from '../trainings/dto/record-attendance.dto';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class TrainingAttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  private getClubId(user: AuthenticatedUser) {
    if (!user.clubId) {
      throw new ForbiddenException(
        'User is not assigned to a club',
      );
    }

    return user.clubId;
  }

  private async resolveTrainingClubId(
    trainingId: string,
    user: AuthenticatedUser,
  ) {
    if (user.role !== Role.SUPER_ADMIN) {
      const clubId = this.getClubId(user);

      await TrainingAccessHelper.assertTrainingAccessible(
        this.prisma,
        trainingId,
        clubId,
      );

      return clubId;
    }

    const training = await this.prisma.training.findUnique({
      where: { id: trainingId },
      select: { clubId: true },
    });

    if (!training) {
      throw new NotFoundException('Training not found');
    }

    return training.clubId;
  }

  async upsertAttendance(
    trainingId: string,
    dto: RecordAttendanceDto,
    user: AuthenticatedUser,
  ) {
    const clubId = await this.resolveTrainingClubId(trainingId, user);

    await TrainingAccessHelper.assertPlayerBelongsToClub(
      this.prisma,
      dto.playerId,
      clubId,
    );

    return this.prisma.trainingAttendance.upsert({
      where: {
        trainingId_playerId: {
          trainingId,
          playerId: dto.playerId,
        },
      },
      create: {
        trainingId,
        playerId: dto.playerId,
        status: dto.status,
        notes: dto.notes,
      },
      update: {
        status: dto.status,
        notes: dto.notes,
      },
    });
  }

  async findAllForTraining(
    trainingId: string,
    user: AuthenticatedUser,
  ) {
    await this.resolveTrainingClubId(trainingId, user);

    return this.prisma.trainingAttendance.findMany({
      where: {
        trainingId,
      },
      include: {
        player: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }
}

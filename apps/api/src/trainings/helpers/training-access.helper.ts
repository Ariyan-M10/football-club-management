import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export class TrainingAccessHelper {
  static async assertTrainingAccessible(
    prisma: PrismaService,
    trainingId: string,
    clubId: string,
  ) {
    const training = await prisma.training.findUnique({
      where: { id: trainingId },
    });

    if (!training) {
      throw new NotFoundException('Training not found');
    }

    if (training.clubId !== clubId) {
      throw new ForbiddenException(
        'You do not have access to this training',
      );
    }

    return training;
  }

  static async assertPlayerBelongsToClub(
    prisma: PrismaService,
    playerId: string,
    clubId: string,
  ) {
    const player = await prisma.player.findUnique({
      where: { id: playerId },
      include: {
        team: {
          select: {
            clubId: true,
          },
        },
      },
    });

    if (!player) {
      throw new NotFoundException('Player not found');
    }

    if (player.team.clubId !== clubId) {
      throw new ForbiddenException(
        'You do not have access to this player',
      );
    }

    return player;
  }
}
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { BulkPlayerMatchStatsDto } from '../dto/bulk-player-stats.dto';
import { MatchAccessHelper } from '../helpers/match-access.helper';
import type { AuthenticatedUser } from '../../auth/types/authenticated-user.type';

@Injectable()
export class MatchStatsService {
  constructor(private readonly prisma: PrismaService) {}

  async bulkUpsert(
    matchId: string,
    dto: BulkPlayerMatchStatsDto,
    user: AuthenticatedUser,
  ) {
    const match = await MatchAccessHelper.assertMatchAccessible(
      this.prisma,
      matchId,
      user.clubId,
    );

    const playerIds = [...new Set(dto.stats.map((s) => s.playerId))];
    const players = await this.prisma.player.findMany({
      where: {
        id: { in: playerIds },
        teamId: {
          in: [match.homeTeamId, match.awayTeamId],
        },
      },
    });

    if (players.length !== playerIds.length) {
      throw new BadRequestException(
        'One or more players do not belong to this match teams',
      );
    }

    return this.prisma.$transaction(
      dto.stats.map((stat) =>
        this.prisma.playerMatchStats.upsert({
          where: {
            matchId_playerId: {
              matchId,
              playerId: stat.playerId,
            },
          },
          create: {
            matchId,
            playerId: stat.playerId,
            minutesPlayed: stat.minutesPlayed,
            goals: stat.goals,
            assists: stat.assists,
            rating: stat.rating,
          },
          update: {
            minutesPlayed: stat.minutesPlayed,
            goals: stat.goals,
            assists: stat.assists,
            rating: stat.rating,
          },
        }),
      ),
    );
  }

  async findByMatch(matchId: string, user: AuthenticatedUser) {
    await MatchAccessHelper.assertMatchAccessible(
      this.prisma,
      matchId,
      user.clubId,
    );

    return this.prisma.playerMatchStats.findMany({
      where: { matchId },
      include: { player: true },
    });
  }
}

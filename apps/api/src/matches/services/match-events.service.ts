import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMatchEventDto } from '../dto/create-match-event.dto';
import { MatchAccessHelper } from '../helpers/match-access.helper';
import type { AuthenticatedUser } from '../../auth/types/authenticated-user.type';

@Injectable()
export class MatchEventsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(matchId: string, dto: CreateMatchEventDto, user: AuthenticatedUser) {
    const match = await MatchAccessHelper.assertMatchAccessible(
      this.prisma,
      matchId,
      user.clubId,
    );

    if (dto.teamId !== match.homeTeamId && dto.teamId !== match.awayTeamId) {
      throw new BadRequestException(
        'teamId must belong to one of the two teams in this match',
      );
    }

    const player = await this.prisma.player.findUnique({
      where: { id: dto.playerId },
    });

    if (!player || player.teamId !== dto.teamId) {
      throw new BadRequestException(
        'playerId does not belong to the specified team',
      );
    }

    return this.prisma.matchEvent.create({
      data: {
        matchId,
        playerId: dto.playerId,
        teamId: dto.teamId,
        type: dto.type,
        minute: dto.minute,
        description: dto.description,
      },
    });
  }

  async findByMatch(matchId: string, user: AuthenticatedUser) {
    await MatchAccessHelper.assertMatchAccessible(
      this.prisma,
      matchId,
      user.clubId,
    );

    return this.prisma.matchEvent.findMany({
      where: { matchId },
      include: { player: true, team: true },
      orderBy: { minute: 'asc' },
    });
  }
}

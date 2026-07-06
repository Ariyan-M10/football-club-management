import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export class MatchAccessHelper {
  static async assertTeamsBelongToClub(
    prisma: PrismaService,
    teamIds: string[],
    clubId: string | null,
  ) {
    const teams = await prisma.team.findMany({
      where: { id: { in: teamIds } },
      select: { id: true, clubId: true },
    });

    if (teams.length !== teamIds.length) {
      throw new NotFoundException('One or more teams not found');
    }

    if (!clubId) {
      return teams;
    }

    // At least one team (home or away) must belong to the requesting club.
    // Opponent teams from other clubs are allowed to exist on the "other side".
    const ownsAny = teams.some((t) => t.clubId === clubId);
    if (!ownsAny) {
      throw new ForbiddenException(
        'You do not have access to manage this match',
      );
    }
  }

  static async assertMatchAccessible(
    prisma: PrismaService,
    matchId: string,
    clubId: string | null,
  ) {
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: { homeTeam: true, awayTeam: true },
    });

    if (!match) {
      throw new NotFoundException('Match not found');
    }

    if (!clubId) {
      return match;
    }

    const ownsAny =
      match.homeTeam.clubId === clubId || match.awayTeam.clubId === clubId;

    if (!ownsAny) {
      throw new ForbiddenException('You do not have access to this match');
    }

    return match;
  }
}

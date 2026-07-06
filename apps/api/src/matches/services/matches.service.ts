import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMatchDto } from '../dto/create-match.dto';
import { UpdateMatchDto } from '../dto/update-match.dto';
import { MatchStatus } from '@prisma/client';
import { MatchAccessHelper } from '../helpers/match-access.helper';
import type { AuthenticatedUser } from '../../auth/types/authenticated-user.type';

@Injectable()
export class MatchesService {
  constructor(private readonly prisma: PrismaService) {}

  private async assertMatchSeasonIntegrity(
    seasonId: string,
    homeTeamId: string,
    awayTeamId: string,
    clubId: string | null,
  ) {
    const season = await this.prisma.season.findUnique({
      where: { id: seasonId },
    });

    if (!season) {
      throw new NotFoundException('Season not found');
    }

    if (clubId && season.clubId !== clubId) {
      throw new ForbiddenException(
        'You cannot use a season from another club',
      );
    }

    const teams = await this.prisma.team.findMany({
      where: {
        id: {
          in: [homeTeamId, awayTeamId],
        },
      },
      select: {
        id: true,
        clubId: true,
        seasonId: true,
      },
    });

    if (teams.length !== 2) {
      throw new NotFoundException('One or more teams not found');
    }

    const seasonClubTeams = teams.filter(
      (team) => team.clubId === season.clubId,
    );

    if (seasonClubTeams.length === 0) {
      throw new BadRequestException(
        'Season must belong to one of the match team clubs',
      );
    }

    const seasonClubTeamsMatchSeason = seasonClubTeams.every(
      (team) => team.seasonId === seasonId,
    );

    if (!seasonClubTeamsMatchSeason) {
      throw new BadRequestException(
        'Teams from the season club must belong to the selected season',
      );
    }

    return season;
  }

  async create(dto: CreateMatchDto, user: AuthenticatedUser) {
    if (dto.homeTeamId === dto.awayTeamId) {
      throw new BadRequestException(
        'homeTeamId and awayTeamId must be different',
      );
    }

    await MatchAccessHelper.assertTeamsBelongToClub(
      this.prisma,
      [dto.homeTeamId, dto.awayTeamId],
      user.clubId,
    );

    await this.assertMatchSeasonIntegrity(
      dto.seasonId,
      dto.homeTeamId,
      dto.awayTeamId,
      user.clubId,
    );

    return this.prisma.match.create({
      data: {
        homeTeamId: dto.homeTeamId,
        awayTeamId: dto.awayTeamId,
        seasonId: dto.seasonId,
        dateTime: new Date(dto.dateTime),
        status: dto.status ?? MatchStatus.SCHEDULED,
        venue: dto.venue,
        createdBy: user.userId,
      },
    });
  }

  async findById(id: string, user: AuthenticatedUser) {
    const match = await MatchAccessHelper.assertMatchAccessible(
      this.prisma,
      id,
      user.clubId!,
    );

    return this.prisma.match.findUnique({
      where: { id: match.id },
      include: {
        homeTeam: true,
        awayTeam: true,
        season: true,
        events: true,
        stats: true,
      },
    });
  }

  async findByTeam(teamId: string, user: AuthenticatedUser) {
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    if (user.clubId && team.clubId !== user.clubId) {
      throw new ForbiddenException('You do not have access to this team');
    }

    return this.prisma.match.findMany({
      where: {
        OR: [{ homeTeamId: teamId }, { awayTeamId: teamId }],
      },
      include: {
        homeTeam: true,
        awayTeam: true,
        season: true,
      },
      orderBy: { dateTime: 'asc' },
    });
  }

  async update(id: string, dto: UpdateMatchDto, user: AuthenticatedUser) {
    const match = await MatchAccessHelper.assertMatchAccessible(
      this.prisma,
      id,
      user.clubId!,
    );

    const isScoreUpdate =
      dto.scoreHome !== undefined || dto.scoreAway !== undefined;

    const nextStatus = dto.status ?? match.status;

    if (
      isScoreUpdate &&
      nextStatus !== MatchStatus.LIVE &&
      nextStatus !== MatchStatus.FINISHED
    ) {
      throw new BadRequestException(
        'Score can only be updated when match is LIVE or FINISHED',
      );
    }

    const homeTeamId = dto.homeTeamId ?? match.homeTeamId;
    const awayTeamId = dto.awayTeamId ?? match.awayTeamId;
    const seasonId = dto.seasonId ?? match.seasonId;

    if (homeTeamId === awayTeamId) {
      throw new BadRequestException(
        'homeTeamId and awayTeamId must be different',
      );
    }

    if (dto.homeTeamId || dto.awayTeamId) {
      await MatchAccessHelper.assertTeamsBelongToClub(
        this.prisma,
        [homeTeamId, awayTeamId],
        user.clubId,
      );
    }

    if (dto.homeTeamId || dto.awayTeamId || dto.seasonId) {
      await this.assertMatchSeasonIntegrity(
        seasonId,
        homeTeamId,
        awayTeamId,
        user.clubId,
      );
    }

    return this.prisma.match.update({
      where: { id },
      data: {
        ...(dto.homeTeamId && { homeTeamId: dto.homeTeamId }),
        ...(dto.awayTeamId && { awayTeamId: dto.awayTeamId }),
        ...(dto.seasonId && { seasonId: dto.seasonId }),
        ...(dto.dateTime && { dateTime: new Date(dto.dateTime) }),
        ...(dto.status && { status: dto.status }),
        ...(dto.venue !== undefined && { venue: dto.venue }),
        ...(dto.scoreHome !== undefined && { scoreHome: dto.scoreHome }),
        ...(dto.scoreAway !== undefined && { scoreAway: dto.scoreAway }),
      },
    });
  }
}

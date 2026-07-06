import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { Role } from '../common/enums/role.enum';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePlayerDto } from './dto/create-player.dto';
import { UpdatePlayerDto } from './dto/update-player.dto';
import { AuthenticatedUser } from '../auth/types/authenticated-user.type';

@Injectable()
export class PlayersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Ensures the team belongs to the requesting user's club,
   * unless the user is SUPER_ADMIN.
   */
  private async assertTeamAccess(teamId: string, user: AuthenticatedUser) {
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      select: { id: true, clubId: true },
    });

    if (!team) {
      throw new NotFoundException(`Team ${teamId} not found`);
    }

    if (user.role !== Role.SUPER_ADMIN && team.clubId !== user.clubId) {
      throw new ForbiddenException('You do not have access to this team');
    }

    return team;
  }

  private buildClubScopeWhere(user: AuthenticatedUser) {
    if (user.role === Role.SUPER_ADMIN) {
      return {};
    }

    if (!user.clubId) {
      throw new ForbiddenException('User has no club assigned');
    }

    return {
      team: {
        clubId: user.clubId,
      },
    };
  }

  async create(dto: CreatePlayerDto, user: AuthenticatedUser) {
    if (user.role === Role.COACH) {
      throw new ForbiddenException('Coaches have read-only access to players');
    }

    await this.assertTeamAccess(dto.teamId, user);

    const existing = await this.prisma.player.findUnique({
      where: {
        teamId_jerseyNumber: {
          teamId: dto.teamId,
          jerseyNumber: dto.jerseyNumber,
        },
      },
    });

    if (existing) {
      throw new ConflictException(
        `Jersey number ${dto.jerseyNumber} is already taken in this team`,
      );
    }

    return this.prisma.player.create({
      data: {
        teamId: dto.teamId,
        firstName: dto.firstName,
        lastName: dto.lastName,
        birthDate: new Date(dto.birthDate),
        nationality: dto.nationality,
        position: dto.position,
        jerseyNumber: dto.jerseyNumber,
      },
    });
  }

  async findAll(user: AuthenticatedUser, teamId?: string) {
    const where = {
      ...this.buildClubScopeWhere(user),
      ...(teamId ? { teamId } : {}),
    };

    return this.prisma.player.findMany({
      where,
      orderBy: [{ teamId: 'asc' }, { jerseyNumber: 'asc' }],
    });
  }

  async findOne(id: string, user: AuthenticatedUser) {
    const player = await this.prisma.player.findUnique({ where: { id } });

    if (!player) {
      throw new NotFoundException(`Player ${id} not found`);
    }

    if (user.role !== Role.SUPER_ADMIN) {
      await this.assertTeamAccess(player.teamId, user);
    }

    return player;
  }

  async update(id: string, dto: UpdatePlayerDto, user: AuthenticatedUser) {
    if (user.role === Role.COACH) {
      throw new ForbiddenException('Coaches have read-only access to players');
    }

    const player = await this.findOne(id, user);

    if (dto.jerseyNumber && dto.jerseyNumber !== player.jerseyNumber) {
      const existing = await this.prisma.player.findUnique({
        where: {
          teamId_jerseyNumber: {
            teamId: player.teamId,
            jerseyNumber: dto.jerseyNumber,
          },
        },
      });
      if (existing) {
        throw new ConflictException(
          `Jersey number ${dto.jerseyNumber} is already taken in this team`,
        );
      }
    }

    return this.prisma.player.update({
      where: { id },
      data: {
        ...dto,
        birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
      },
    });
  }

  async remove(id: string, user: AuthenticatedUser) {
    if (user.role === Role.COACH) {
      throw new ForbiddenException('Coaches have read-only access to players');
    }

    await this.findOne(id, user);

    await this.prisma.player.delete({ where: { id } });

    return { id, deleted: true };
  }
}
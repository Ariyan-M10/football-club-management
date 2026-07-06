import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { Role } from '../common/enums/role.enum';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';

@Injectable()
export class TeamsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateTeamDto) {
    const [club, season] = await Promise.all([
      this.prisma.club.findUnique({ where: { id: dto.clubId } }),
      this.prisma.season.findUnique({ where: { id: dto.seasonId } }),
    ]);

    if (!club) throw new BadRequestException('Club not found');
    if (!season) throw new BadRequestException('Season not found');
    if (season.clubId !== dto.clubId) {
      throw new BadRequestException(
        'Season does not belong to the specified club',
      );
    }

    return this.prisma.team.create({ data: { ...dto } });
  }

  private getClubId(user: AuthenticatedUser) {
    if (!user.clubId) {
      throw new ForbiddenException('User is not assigned to a club');
    }

    return user.clubId;
  }

  async findAll(
    user: AuthenticatedUser,
    clubId?: string,
    seasonId?: string,
  ) {
    if (user.role !== Role.SUPER_ADMIN) {
      const scopedClubId = this.getClubId(user);

      if (clubId && clubId !== scopedClubId) {
        throw new ForbiddenException(
          'You cannot access teams from another club',
        );
      }

      return this.prisma.team.findMany({
        where: {
          clubId: scopedClubId,
          ...(seasonId && { seasonId }),
        },
        orderBy: { name: 'asc' },
      });
    }

    return this.prisma.team.findMany({
      where: {
        ...(clubId && { clubId }),
        ...(seasonId && { seasonId }),
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string, user?: AuthenticatedUser) {
    const team =
      user && user.role !== Role.SUPER_ADMIN
        ? await this.prisma.team.findFirst({
            where: {
              id,
              clubId: this.getClubId(user),
            },
          })
        : await this.prisma.team.findUnique({ where: { id } });

    if (!team) {
      throw new NotFoundException(`Team with id ${id} not found`);
    }
    return team;
  }

  async update(id: string, dto: UpdateTeamDto) {
    await this.findOne(id);
    return this.prisma.team.update({ where: { id }, data: { ...dto } });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.team.delete({ where: { id } });
  }
}

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateSeasonDto } from './dto/create-season.dto';
import { UpdateSeasonDto } from './dto/update-season.dto';
import { Role } from '../common/enums/role.enum';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';

@Injectable()
export class SeasonsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateSeasonDto) {
    this.validateDateRange(dto.startDate, dto.endDate);

    const club = await this.prisma.club.findUnique({
      where: { id: dto.clubId },
    });
    if (!club) {
      throw new BadRequestException('Club not found');
    }

    return this.prisma.season.create({
      data: {
        name: dto.name,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        clubId: dto.clubId,
        isActive: dto.isActive ?? false,
      },
    });
  }

  private getClubId(user: AuthenticatedUser) {
    if (!user.clubId) {
      throw new ForbiddenException('User is not assigned to a club');
    }

    return user.clubId;
  }

  async findAll(user: AuthenticatedUser, clubId?: string) {
    if (user.role !== Role.SUPER_ADMIN) {
      const scopedClubId = this.getClubId(user);

      if (clubId && clubId !== scopedClubId) {
        throw new ForbiddenException(
          'You cannot access seasons from another club',
        );
      }

      return this.prisma.season.findMany({
        where: { clubId: scopedClubId },
        orderBy: { startDate: 'desc' },
      });
    }

    return this.prisma.season.findMany({
      where: clubId ? { clubId } : undefined,
      orderBy: { startDate: 'desc' },
    });
  }

  async findOne(id: string, user?: AuthenticatedUser) {
    const season =
      user && user.role !== Role.SUPER_ADMIN
        ? await this.prisma.season.findFirst({
            where: {
              id,
              clubId: this.getClubId(user),
            },
          })
        : await this.prisma.season.findUnique({ where: { id } });

    if (!season) {
      throw new NotFoundException(`Season with id ${id} not found`);
    }
    return season;
  }

  async update(id: string, dto: UpdateSeasonDto) {
    await this.findOne(id);

    if (dto.startDate && dto.endDate) {
      this.validateDateRange(dto.startDate, dto.endDate);
    }

    return this.prisma.season.update({
      where: { id },
      data: {
        ...dto,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.season.delete({ where: { id } });
  }

  private validateDateRange(start: string, end: string) {
    if (new Date(start) >= new Date(end)) {
      throw new BadRequestException('startDate must be before endDate');
    }
  }
}

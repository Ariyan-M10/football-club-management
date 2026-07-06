// apps/api/src/clubs/clubs.service.ts

import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateClubDto } from './dto/create-club.dto';
import { UpdateClubDto } from './dto/update-club.dto';
import { Role } from '../common/enums/role.enum';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';

@Injectable()
export class ClubsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateClubDto) {
    return this.prisma.club.create({
      data: {
        name: dto.name,
        city: dto.city,
        logoUrl: dto.logoUrl,
      },
    });
  }

  async findAll(user: AuthenticatedUser) {
    if (user.role !== Role.SUPER_ADMIN) {
      if (!user.clubId) {
        throw new ForbiddenException('User is not assigned to a club');
      }

      return this.prisma.club.findMany({
        where: { id: user.clubId },
        orderBy: { createdAt: 'desc' },
      });
    }

    return this.prisma.club.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, user?: AuthenticatedUser) {
    if (user && user.role !== Role.SUPER_ADMIN && user.clubId !== id) {
      throw new NotFoundException(`Club with id ${id} not found`);
    }

    const club = await this.prisma.club.findUnique({
      where: { id },
    });

    if (!club) {
      throw new NotFoundException(`Club with id ${id} not found`);
    }

    return club;
  }

  async update(id: string, dto: UpdateClubDto) {
    await this.findOne(id); // ensures 404 instead of Prisma P2025 error

    return this.prisma.club.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.club.delete({
      where: { id },
    });

    return { message: 'Club deleted successfully' };
  }
}

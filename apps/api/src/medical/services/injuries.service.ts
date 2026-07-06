import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjuryStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { Role } from '../../common/enums/role.enum';
import type { AuthenticatedUser } from '../../auth/types/authenticated-user.type';
import { CreateInjuryDto } from '../dto/create-injury.dto';
import { UpdateInjuryDto } from '../dto/update-injury.dto';
import { CloseInjuryDto } from '../dto/close-injury.dto';
import {
  assertCanViewInjury,
  assertCanWriteInjury,
} from '../helpers/injury-access.helper';

@Injectable()
export class InjuriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(user: AuthenticatedUser, dto: CreateInjuryDto) {
    const player = await this.prisma.player.findUnique({
        where: { id: dto.playerId },
        include: {
            team: true,
        },
    });

    if (!player) {
      throw new NotFoundException('Player not found');
    }

    assertCanWriteInjury(user, player.team.clubId);

    return this.prisma.injury.create({
      data: {
        playerId: dto.playerId,
        clubId: player.team.clubId,
        injuryType: dto.injuryType,
        description: dto.description,
        injuryDate: new Date(dto.injuryDate),
        expectedReturnDate: dto.expectedReturnDate
          ? new Date(dto.expectedReturnDate)
          : null,
        medicalNotes: dto.medicalNotes,
        status: InjuryStatus.ACTIVE,
        createdById: user.userId,
      },
    });
  }

  async update(user: AuthenticatedUser, id: string, dto: UpdateInjuryDto) {
    const injury = await this.findOrThrow(id);

    assertCanWriteInjury(user, injury.clubId);

    if (dto.playerId && dto.playerId !== injury.playerId) {
      throw new BadRequestException('Cannot change playerId of an existing injury');
    }

    return this.prisma.injury.update({
      where: { id },
      data: {
        injuryType: dto.injuryType,
        description: dto.description,
        injuryDate: dto.injuryDate ? new Date(dto.injuryDate) : undefined,
        expectedReturnDate: dto.expectedReturnDate
          ? new Date(dto.expectedReturnDate)
          : undefined,
        actualReturnDate: dto.actualReturnDate
          ? new Date(dto.actualReturnDate)
          : undefined,
        medicalNotes: dto.medicalNotes,
        updatedById: user.userId,
      },
    });
  }

  async close(user: AuthenticatedUser, id: string, dto: CloseInjuryDto) {
    const injury = await this.findOrThrow(id);

    assertCanWriteInjury(user, injury.clubId);

    if (injury.status === InjuryStatus.RECOVERED) {
      throw new BadRequestException('Injury is already marked as recovered');
    }

    return this.prisma.injury.update({
      where: { id },
      data: {
        status: InjuryStatus.RECOVERED,
        actualReturnDate: new Date(dto.actualReturnDate),
        medicalNotes: dto.medicalNotes ?? injury.medicalNotes,
        updatedById: user.userId,
      },
    });
  }

  async findOne(user: AuthenticatedUser, id: string) {
    const injury = await this.findOrThrow(id);

    assertCanViewInjury(user, injury.clubId, injury.playerId);

    return injury;
  }

  async findByPlayer(user: AuthenticatedUser, playerId: string) {
    const player = await this.prisma.player.findUnique({
        where: { id: playerId },
        include: {
            team: true,
        },
    });

    if (!player) {
      throw new NotFoundException('Player not found');
    }

    assertCanViewInjury(user, player.team.clubId, playerId);

    return this.prisma.injury.findMany({
      where: { playerId },
      orderBy: { injuryDate: 'desc' },
    });
  }

    async findOwnInjuries(user: AuthenticatedUser) {
        if (user.role !== Role.PLAYER) {
            throw new BadRequestException('Only players can access their own injury records');
        }

        return this.prisma.injury.findMany({
            where: {
                createdById: user.userId, // یا اگر بعداً userId به player وصل کردی اصلاح میشه
            },
            orderBy: { injuryDate: 'desc' },
        });
    }

  async findAllForClub(user: AuthenticatedUser, clubId: string) {
    if (user.role !== Role.SUPER_ADMIN && user.clubId !== clubId) {
      throw new BadRequestException('You cannot access injury records for another club');
    }

    return this.prisma.injury.findMany({
      where: { clubId },
      orderBy: { injuryDate: 'desc' },
    });
  }

  private async findOrThrow(id: string) {
    const injury = await this.prisma.injury.findUnique({ where: { id } });

    if (!injury) {
      throw new NotFoundException('Injury record not found');
    }

    return injury;
  }
}
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMembershipDto } from './dto/create-membership.dto';

@Injectable()
export class MembershipsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateMembershipDto) {
    const [user, club] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: dto.userId } }),
      this.prisma.club.findUnique({ where: { id: dto.clubId } }),
    ]);

    if (!user) throw new BadRequestException('User not found');
    if (!club) throw new BadRequestException('Club not found');

    try {
      return await this.prisma.clubMembership.create({ data: { ...dto } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'This user already has this role in this club',
        );
      }
      throw error;
    }
  }

  async findAll(clubId?: string, userId?: string) {
    return this.prisma.clubMembership.findMany({
      where: {
        ...(clubId && { clubId }),
        ...(userId && { userId }),
      },
      include: { user: true, club: true },
    });
  }

  async remove(id: string) {
    const membership = await this.prisma.clubMembership.findUnique({
      where: { id },
    });
    if (!membership) {
      throw new NotFoundException(`Membership with id ${id} not found`);
    }
    return this.prisma.clubMembership.delete({ where: { id } });
  }
}
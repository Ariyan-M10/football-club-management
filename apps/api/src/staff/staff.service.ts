import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '../common/enums/role.enum';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStaffDto } from './dto/create-staff.dto';
import { UpdateStaffDto } from './dto/update-staff.dto';
import { AuthenticatedUser } from '../auth/types/authenticated-user.type';

@Injectable()
export class StaffService {
  constructor(private readonly prisma: PrismaService) {}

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

  async create(dto: CreateStaffDto, user: AuthenticatedUser) {
    if (user.role === Role.COACH) {
      throw new ForbiddenException('Coaches have read-only access to staff');
    }

    await this.assertTeamAccess(dto.teamId, user);

    return this.prisma.staff.create({
      data: {
        teamId: dto.teamId,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: dto.role,
        phone: dto.phone,
        email: dto.email,
      },
    });
  }

  async findAll(user: AuthenticatedUser, teamId?: string) {
    const where = {
      ...this.buildClubScopeWhere(user),
      ...(teamId ? { teamId } : {}),
    };

    return this.prisma.staff.findMany({
      where,
      orderBy: [{ teamId: 'asc' }, { role: 'asc' }],
    });
  }

  async findOne(id: string, user: AuthenticatedUser) {
    const staff = await this.prisma.staff.findUnique({ where: { id } });

    if (!staff) {
      throw new NotFoundException(`Staff member ${id} not found`);
    }

    if (user.role !== Role.SUPER_ADMIN) {
      await this.assertTeamAccess(staff.teamId, user);
    }

    return staff;
  }

  async update(id: string, dto: UpdateStaffDto, user: AuthenticatedUser) {
    if (user.role === Role.COACH) {
      throw new ForbiddenException('Coaches have read-only access to staff');
    }

    await this.findOne(id, user);

    return this.prisma.staff.update({
      where: { id },
      data: { ...dto },
    });
  }

  async remove(id: string, user: AuthenticatedUser) {
    if (user.role === Role.COACH) {
      throw new ForbiddenException('Coaches have read-only access to staff');
    }

    await this.findOne(id, user);

    await this.prisma.staff.delete({ where: { id } });

    return { id, deleted: true };
  }
}
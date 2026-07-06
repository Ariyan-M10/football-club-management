import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma, User, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';

const SALT_ROUNDS = 10;
const DEFAULT_REGISTER_ROLE = UserRole.PLAYER;

export type UserWithMemberships = Prisma.UserGetPayload<{
  include: {
    memberships: {
      select: {
        clubId: true;
        role: true;
      };
    };
  };
}>;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findByEmailWithMemberships(
    email: string,
  ): Promise<UserWithMemberships | null> {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        memberships: {
          select: {
            clubId: true,
            role: true,
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findAuthenticatedById(id: string): Promise<UserWithMemberships | null> {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        memberships: {
          select: {
            clubId: true,
            role: true,
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });
  }

  async create(dto: Omit<CreateUserDto, 'role'>): Promise<User> {
    const existing = await this.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(dto.password, SALT_ROUNDS);

    return this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        password: hashedPassword,
        role: DEFAULT_REGISTER_ROLE,
      },
    });
  }
}

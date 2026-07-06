import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '@prisma/client';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from '../common/types/jwt-payload.type';

export interface AuthResult {
  accessToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    clubId: string | null;
    firstName: string;
    lastName: string;
  };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    const user = await this.usersService.create(dto);
    return this.buildAuthResult(user, null);
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await this.usersService.findByEmailWithMemberships(dto.email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.password);

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.buildAuthResult(
      user,
      this.resolvePrimaryClubId(user.role, user.memberships),
    );
  }

  private buildAuthResult(user: User, clubId: string | null): AuthResult {
    const { firstName, lastName } = this.splitName(user.name);

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET')!,
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') as '1d',
    });

    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        clubId,
        firstName,
        lastName,
      },
    };
  }

  private splitName(name: string): { firstName: string; lastName: string } {
    const [firstName = '', ...rest] = name.trim().split(/\s+/);

    return {
      firstName,
      lastName: rest.join(' '),
    };
  }

  private resolvePrimaryClubId(
    role: UserRole,
    memberships: { clubId: string }[],
  ): string | null {
    if (role === UserRole.SUPER_ADMIN) {
      return null;
    }

    return memberships[0]?.clubId ?? null;
  }
}

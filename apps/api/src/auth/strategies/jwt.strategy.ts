import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserRole } from '@prisma/client';
import { UsersService } from '../../users/users.service';
import { JwtPayload } from '../../common/types/jwt-payload.type';
import { Role } from '../../common/enums/role.enum';
import type { AuthenticatedUser } from '../types/authenticated-user.type';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET')!,
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const user = await this.usersService.findAuthenticatedById(payload.sub);

    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    const clubId =
      user.role === UserRole.SUPER_ADMIN
        ? null
        : (user.memberships[0]?.clubId ?? null);
    const [firstName = '', ...lastNameParts] = user.name.trim().split(/\s+/);

    return {
      userId: user.id,
      sub: user.id,
      name: user.name,
      firstName,
      lastName: lastNameParts.join(' '),
      email: user.email,
      role: user.role as Role,
      clubId,
    };
  }
}

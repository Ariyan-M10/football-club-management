import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../../auth/types/authenticated-user.type';
import { InjuriesService } from '../services/injuries.service';
import { CreateInjuryDto } from '../dto/create-injury.dto';
import { UpdateInjuryDto } from '../dto/update-injury.dto';
import { CloseInjuryDto } from '../dto/close-injury.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('medical/injuries')
export class InjuriesController {
  constructor(private readonly injuriesService: InjuriesService) {}

  @Post()
  @Roles(Role.SUPER_ADMIN, Role.CLUB_ADMIN, Role.COACH, Role.STAFF)
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateInjuryDto,
  ) {
    return this.injuriesService.create(user, dto);
  }

  @Patch(':id')
  @Roles(Role.SUPER_ADMIN, Role.CLUB_ADMIN, Role.COACH, Role.STAFF)
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateInjuryDto,
  ) {
    return this.injuriesService.update(user, id, dto);
  }

  @Patch(':id/close')
  @Roles(Role.SUPER_ADMIN, Role.CLUB_ADMIN, Role.COACH, Role.STAFF)
  close(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: CloseInjuryDto,
  ) {
    return this.injuriesService.close(user, id, dto);
  }

  @Get('me')
  @Roles(Role.PLAYER)
  findOwnInjuries(@CurrentUser() user: AuthenticatedUser) {
    return this.injuriesService.findOwnInjuries(user);
  }

  @Get('player/:playerId')
  @Roles(
    Role.SUPER_ADMIN,
    Role.CLUB_ADMIN,
    Role.COACH,
    Role.STAFF,
    Role.PLAYER,
  )
  findByPlayer(
    @CurrentUser() user: AuthenticatedUser,
    @Param('playerId') playerId: string,
  ) {
    return this.injuriesService.findByPlayer(user, playerId);
  }

  @Get('club/:clubId')
  @Roles(Role.SUPER_ADMIN, Role.CLUB_ADMIN, Role.COACH, Role.STAFF)
  findAllForClub(
    @CurrentUser() user: AuthenticatedUser,
    @Param('clubId') clubId: string,
  ) {
    return this.injuriesService.findAllForClub(user, clubId);
  }

  @Get(':id')
  @Roles(
    Role.SUPER_ADMIN,
    Role.CLUB_ADMIN,
    Role.COACH,
    Role.STAFF,
    Role.PLAYER,
  )
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.injuriesService.findOne(user, id);
  }
}
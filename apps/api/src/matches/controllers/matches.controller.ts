import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { Role } from 'src/common/enums/role.enum';
import { MatchesService } from '../services/matches.service';
import { CreateMatchDto } from '../dto/create-match.dto';
import { UpdateMatchDto } from '../dto/update-match.dto';
import type { AuthenticatedUser } from '../../auth/types/authenticated-user.type';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Post()
  @Roles(Role.CLUB_ADMIN, Role.COACH)
  create(@Body() dto: CreateMatchDto, @CurrentUser() user: AuthenticatedUser) {
    return this.matchesService.create(dto, user);
  }

  @Get('team/:teamId')
  findByTeam(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.matchesService.findByTeam(teamId, user);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.matchesService.findById(id, user);
  }

  @Patch(':id')
  @Roles(Role.CLUB_ADMIN, Role.COACH)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMatchDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.matchesService.update(id, dto, user);
  }
}

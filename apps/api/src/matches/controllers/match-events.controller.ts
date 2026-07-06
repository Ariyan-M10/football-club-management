import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { Role } from 'src/common/enums/role.enum';
import { MatchEventsService } from '../services/match-events.service';
import { CreateMatchEventDto } from '../dto/create-match-event.dto';
import type { AuthenticatedUser } from '../../auth/types/authenticated-user.type';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('matches/:id/events')
export class MatchEventsController {
  constructor(private readonly matchEventsService: MatchEventsService) {}

  @Post()
  @Roles(Role.CLUB_ADMIN, Role.COACH)
  create(
    @Param('id', ParseUUIDPipe) matchId: string,
    @Body() dto: CreateMatchEventDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.matchEventsService.create(matchId, dto, user);
  }

  @Get()
  findAll(
    @Param('id', ParseUUIDPipe) matchId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.matchEventsService.findByMatch(matchId, user);
  }
}
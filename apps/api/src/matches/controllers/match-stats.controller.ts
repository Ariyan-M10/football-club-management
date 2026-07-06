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
import { MatchStatsService } from '../services/match-stats.service';
import { BulkPlayerMatchStatsDto } from '../dto/bulk-player-stats.dto';
import type { AuthenticatedUser } from 'src/auth/types/authenticated-user.type';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('matches/:id/stats')
export class MatchStatsController {
  constructor(private readonly matchStatsService: MatchStatsService) {}

  @Post('bulk')
  @Roles(Role.CLUB_ADMIN, Role.COACH)
  bulkUpsert(
    @Param('id', ParseUUIDPipe) matchId: string,
    @Body() dto: BulkPlayerMatchStatsDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.matchStatsService.bulkUpsert(matchId, dto, user);
  }

  @Get()
  findAll(
    @Param('id', ParseUUIDPipe) matchId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.matchStatsService.findByMatch(matchId, user);
  }
}
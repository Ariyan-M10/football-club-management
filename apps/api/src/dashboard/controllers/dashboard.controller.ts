import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';

import { Role } from '../../common/enums/role.enum';

import type { AuthenticatedUser } from '../../auth/types/authenticated-user.type';

import { DashboardService } from '../services/dashboard.service';
import { DashboardFilterDto } from '../dto/dashboard-filter.dto';

@UseGuards(
  JwtAuthGuard,
  RolesGuard,
)
@Controller('dashboard')
export class DashboardController {
  constructor(
    private readonly dashboardService: DashboardService,
  ) {}

  @Get('summary')
  @Roles(
    Role.SUPER_ADMIN,
    Role.CLUB_ADMIN,
    Role.COACH,
    Role.STAFF,
  )
  getSummary(
    @CurrentUser()
    user: AuthenticatedUser,
    @Query()
    filter: DashboardFilterDto,
  ) {
    return this.dashboardService.getClubSummary(
      user,
      filter,
    );
  }

  @Get('finance')
  @Roles(
    Role.SUPER_ADMIN,
    Role.CLUB_ADMIN,
  )
  getFinance(
    @CurrentUser()
    user: AuthenticatedUser,
    @Query()
    filter: DashboardFilterDto,
  ) {
    return this.dashboardService.getFinancialSummary(
      user,
      filter,
    );
  }

  @Get('players')
  @Roles(
    Role.SUPER_ADMIN,
    Role.CLUB_ADMIN,
    Role.COACH,
    Role.STAFF,
  )
  getPlayerAnalytics(
    @CurrentUser()
    user: AuthenticatedUser,
    @Query()
    filter: DashboardFilterDto,
  ) {
    return this.dashboardService.getPlayerAnalytics(
      user,
      filter,
    );
  }
}

import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';

import { TrainingAttendanceService } from './training-attendance.service';

import { RecordAttendanceDto } from './dto/record-attendance.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('trainings/:id/attendance')
export class TrainingAttendanceController {
  constructor(
    private readonly attendanceService: TrainingAttendanceService,
  ) {}

  @Post()
  @Roles(Role.SUPER_ADMIN, Role.CLUB_ADMIN, Role.COACH)
  recordAttendance(
    @Param('id') trainingId: string,
    @Body() dto: RecordAttendanceDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.attendanceService.upsertAttendance(
      trainingId,
      dto,
      user,
    );
  }

  @Get()
  findAll(
    @Param('id') trainingId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.attendanceService.findAllForTraining(
      trainingId,
      user,
    );
  }
}
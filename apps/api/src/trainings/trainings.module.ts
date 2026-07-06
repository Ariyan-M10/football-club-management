import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';

import { TrainingsController } from './trainings.controller';
import { TrainingAttendanceController } from './training-attendance.controller';

import { TrainingsService } from './trainings.service';
import { TrainingAttendanceService } from './training-attendance.service';

@Module({
  imports: [PrismaModule],

  controllers: [
    TrainingsController,
    TrainingAttendanceController,
  ],

  providers: [
    TrainingsService,
    TrainingAttendanceService,
  ],

  exports: [
    TrainingsService,
    TrainingAttendanceService,
  ],
})
export class TrainingsModule {}
import {
  Controller,
 Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';

import { TrainingsService } from './trainings.service';

import { CreateTrainingDto } from './dto/create-training.dto';
import { UpdateTrainingDto } from './dto/update-training.dto';
import { TrainingQueryDto } from './dto/training-query.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('trainings')
export class TrainingsController {
  constructor(
    private readonly trainingsService: TrainingsService,
  ) {}

  @Post()
  @Roles(Role.CLUB_ADMIN)
  create(
    @Body() dto: CreateTrainingDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.trainingsService.create(dto, user);
  }

  @Get()
  findAll(
    @Query() query: TrainingQueryDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.trainingsService.findAll(query, user);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.trainingsService.findOne(id, user);
  }

  @Patch(':id')
  @Roles(Role.SUPER_ADMIN, Role.CLUB_ADMIN)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTrainingDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.trainingsService.update(id, dto, user);
  }

  @Delete(':id')
  @Roles(Role.SUPER_ADMIN, Role.CLUB_ADMIN)
  remove(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.trainingsService.remove(id, user);
  }
}

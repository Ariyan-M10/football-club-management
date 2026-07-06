import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../../auth/types/authenticated-user.type';

import { IncomeService } from '../services/incomes.service';

import { CreateIncomeDto } from '../dto/create-income.dto';
import { UpdateIncomeDto } from '../dto/update-income.dto';
import { QueryIncomeDto } from '../dto/query-income.dto';

@Controller('income')
@UseGuards(JwtAuthGuard, RolesGuard)
export class IncomeController {
  constructor(
    private readonly incomeService: IncomeService,
  ) {}

  @Post()
  @Roles(Role.SUPER_ADMIN, Role.CLUB_ADMIN)
  create(
    @Body() dto: CreateIncomeDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.incomeService.create(dto, user);
  }

  @Get()
  @Roles(
    Role.SUPER_ADMIN,
    Role.CLUB_ADMIN,
    Role.COACH,
    Role.STAFF,
  )
  findAll(
    @Query() query: QueryIncomeDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.incomeService.findAll(query, user);
  }

  @Get(':id')
  @Roles(
    Role.SUPER_ADMIN,
    Role.CLUB_ADMIN,
    Role.COACH,
    Role.STAFF,
  )
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.incomeService.findOne(id, user);
  }

  @Patch(':id')
  @Roles(Role.SUPER_ADMIN, Role.CLUB_ADMIN)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateIncomeDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.incomeService.update(
      id,
      dto,
      user,
    );
  }

  @Delete(':id')
  @Roles(Role.SUPER_ADMIN, Role.CLUB_ADMIN)
  remove(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.incomeService.remove(id, user);
  }
}
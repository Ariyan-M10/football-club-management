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

import { ExpensesService } from '../services/expenses.service';

import { CreateExpenseDto } from '../dto/create-expense.dto';
import { UpdateExpenseDto } from '../dto/update-expense.dto';
import { QueryExpenseDto } from '../dto/query-expense.dto';

@Controller('expenses')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExpensesController {
  constructor(
    private readonly expensesService: ExpensesService,
  ) {}

  @Post()
  @Roles(Role.SUPER_ADMIN, Role.CLUB_ADMIN)
  create(
    @Body() dto: CreateExpenseDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.expensesService.create(dto, user);
  }

  @Get()
  @Roles(
    Role.SUPER_ADMIN,
    Role.CLUB_ADMIN,
    Role.COACH,
    Role.STAFF,
  )
  findAll(
    @Query() query: QueryExpenseDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.expensesService.findAll(query, user);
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
    return this.expensesService.findOne(id, user);
  }

  @Patch(':id')
  @Roles(Role.SUPER_ADMIN, Role.CLUB_ADMIN)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateExpenseDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.expensesService.update(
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
    return this.expensesService.remove(id, user);
  }
}
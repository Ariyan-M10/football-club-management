import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';

import { ExpensesController } from './controllers/expenses.controller';
import { IncomeController } from './controllers/incomes.controller';

import { ExpensesService } from './services/expenses.service';
import { IncomeService } from './services/incomes.service';

@Module({
  imports: [
    PrismaModule,
  ],
  controllers: [
    ExpensesController,
    IncomeController,
  ],
  providers: [
    ExpensesService,
    IncomeService,
  ],
  exports: [
    ExpensesService,
    IncomeService,
  ],
})
export class FinanceModule {}

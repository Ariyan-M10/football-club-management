import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';

import { ClubsModule } from './clubs/clubs.module';
import { SeasonsModule } from './seasons/seasons.module';
import { TeamsModule } from './teams/teams.module';
import { MembershipsModule } from './memberships/memberships.module';

import { PlayersModule } from './players/players.module';
import { StaffModule } from './staff/staff.module';

import { MatchesModule } from './matches/matches.module';

import { TrainingsModule } from './trainings/trainings.module';

import { FinanceModule } from './finance/finance.module';
import { MedicalModule } from './medical/medical.module';

import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    PrismaModule,
    UsersModule,
    AuthModule,

    ClubsModule,
    SeasonsModule,
    TeamsModule,
    MembershipsModule,

    PlayersModule,
    StaffModule,

    MatchesModule,

    TrainingsModule,

    FinanceModule,
    MedicalModule,

    DashboardModule,
  ],
})
export class AppModule {}

import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { MatchesController } from './controllers/matches.controller';
import { MatchEventsController } from './controllers/match-events.controller';
import { MatchStatsController } from './controllers/match-stats.controller';
import { MatchesService } from './services/matches.service';
import { MatchEventsService } from './services/match-events.service';
import { MatchStatsService } from './services/match-stats.service';

@Module({
  imports: [PrismaModule],
  controllers: [
    MatchesController,
    MatchEventsController,
    MatchStatsController,
  ],
  providers: [MatchesService, MatchEventsService, MatchStatsService],
  exports: [MatchesService, MatchEventsService, MatchStatsService],
})
export class MatchesModule {}
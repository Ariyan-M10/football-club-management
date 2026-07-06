import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { InjuriesController } from './controllers/injuries.controller';
import { InjuriesService } from './services/injuries.service';

@Module({
  imports: [PrismaModule],
  controllers: [InjuriesController],
  providers: [InjuriesService],
  exports: [InjuriesService],
})
export class MedicalModule {}
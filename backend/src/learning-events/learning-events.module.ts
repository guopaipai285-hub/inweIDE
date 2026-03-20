import { Module } from '@nestjs/common';
import { LearningEventsService } from './learning-events.service';
import { LearningEventsController } from './learning-events.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [LearningEventsService],
  controllers: [LearningEventsController],
  exports: [LearningEventsService],
})
export class LearningEventsModule {}

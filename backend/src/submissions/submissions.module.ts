import { Module, forwardRef } from '@nestjs/common';
import { SubmissionsService } from './submissions.service';
import { SubmissionsController } from './submissions.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AbilityScoresModule } from '../ability-scores/ability-scores.module';

@Module({
  imports: [PrismaModule, forwardRef(() => AbilityScoresModule)],
  providers: [SubmissionsService],
  controllers: [SubmissionsController],
  exports: [SubmissionsService],
})
export class SubmissionsModule {}

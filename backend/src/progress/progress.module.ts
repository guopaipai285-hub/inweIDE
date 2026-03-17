import { Module, forwardRef } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { ProgressController } from './progress.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AbilityScoresModule } from '../ability-scores/ability-scores.module';

@Module({
  imports: [PrismaModule, forwardRef(() => AbilityScoresModule)],
  providers: [ProgressService],
  controllers: [ProgressController],
  exports: [ProgressService],
})
export class ProgressModule {}

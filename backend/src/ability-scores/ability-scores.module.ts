import { Module } from '@nestjs/common';
import { AbilityScoresService } from './ability-scores.service';
import { AbilityScoresController } from './ability-scores.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { CourseCompletionCalculator } from './calculators/course-completion.calculator';
import { AssignmentQualityCalculator } from './calculators/assignment-quality.calculator';
import { IdeInteractionCalculator } from './calculators/ide-interaction.calculator';
import { LearningActivityCalculator } from './calculators/learning-activity.calculator';
import { AbilityGrowthCalculator } from './calculators/ability-growth.calculator';

@Module({
  imports: [PrismaModule],
  providers: [
    AbilityScoresService,
    CourseCompletionCalculator,
    AssignmentQualityCalculator,
    IdeInteractionCalculator,
    LearningActivityCalculator,
    AbilityGrowthCalculator,
  ],
  controllers: [AbilityScoresController],
  exports: [AbilityScoresService],
})
export class AbilityScoresModule {}

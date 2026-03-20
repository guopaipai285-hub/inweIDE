import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CoursesModule } from './courses/courses.module';
import { CategoriesModule } from './categories/categories.module';
import { EnrollmentsModule } from './enrollments/enrollments.module';
import { ProgressModule } from './progress/progress.module';
import { SubmissionsModule } from './submissions/submissions.module';
import { IdeProgressModule } from './ide-progress/ide-progress.module';
import { AbilityScoresModule } from './ability-scores/ability-scores.module';
import { AiConversationsModule } from './ai-conversations/ai-conversations.module';
import { UserMemoryModule } from './user-memory/user-memory.module';
import { LearningEventsModule } from './learning-events/learning-events.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    CoursesModule,
    CategoriesModule,
    EnrollmentsModule,
    ProgressModule,
    SubmissionsModule,
    IdeProgressModule,
    AbilityScoresModule,
    AiConversationsModule,
    UserMemoryModule,
    LearningEventsModule,
  ],
})
export class AppModule {}

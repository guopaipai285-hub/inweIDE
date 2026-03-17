import { Module } from '@nestjs/common';
import { IdeProgressService } from './ide-progress.service';
import { IdeProgressController } from './ide-progress.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [IdeProgressService],
  controllers: [IdeProgressController],
  exports: [IdeProgressService],
})
export class IdeProgressModule {}

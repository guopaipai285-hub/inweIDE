import { Module } from '@nestjs/common';
import { UserMemoryService } from './user-memory.service';
import { UserMemoryController } from './user-memory.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [UserMemoryService],
  controllers: [UserMemoryController],
  exports: [UserMemoryService],
})
export class UserMemoryModule {}

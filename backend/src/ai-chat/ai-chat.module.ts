import { Module } from '@nestjs/common';
import { AiChatService } from './ai-chat.service';
import { AiChatController } from './ai-chat.controller';
import { DoubaoImageService } from './doubao-image.service';
import { SystemConfigModule } from '../system-config/system-config.module';
import { AiPromptsModule } from '../ai-prompts/ai-prompts.module';

@Module({
  imports: [SystemConfigModule, AiPromptsModule],
  providers: [AiChatService, DoubaoImageService],
  controllers: [AiChatController],
  exports: [AiChatService, DoubaoImageService],
})
export class AiChatModule {}

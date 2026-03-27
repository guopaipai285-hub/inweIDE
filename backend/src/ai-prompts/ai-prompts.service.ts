import { Injectable } from '@nestjs/common';
import { ideBrainstormPrompt } from './prompts/ide-brainstorm';
import { ideModelingPrompt } from './prompts/ide-modeling';
import { ideEngineeringPrompt } from './prompts/ide-engineering';
import { ideSimulationPrompt } from './prompts/ide-simulation';
import { courseEditorPrompt } from './prompts/course-editor';
import { studentAssistantPrompt } from './prompts/student-assistant';
import { courseCreatorDesignPrompt } from './prompts/course-creator-design';
import { courseCreatorPreviewPrompt } from './prompts/course-creator-preview';

type PromptBuilder = (ctx: Record<string, string>) => string;

const PROMPT_REGISTRY: Record<string, PromptBuilder> = {
  IDE_BRAINSTORM: ideBrainstormPrompt,
  IDE_MODELING: ideModelingPrompt,
  IDE_ENGINEERING: ideEngineeringPrompt,
  IDE_SIMULATION: ideSimulationPrompt,
  COURSE_EDITOR: courseEditorPrompt,
  STUDENT_ASSISTANT: studentAssistantPrompt,
  COURSE_CREATOR_DESIGN: courseCreatorDesignPrompt,
  COURSE_CREATOR_PREVIEW: courseCreatorPreviewPrompt,
};

@Injectable()
export class AiPromptsService {
  /**
   * 根据场景名和动态上下文生成系统提示词。
   * 若场景不存在，返回 null（调用方可决定是否使用默认提示词）。
   */
  getPrompt(scene: string, context?: Record<string, string>): string | null {
    const builder = PROMPT_REGISTRY[scene];
    if (!builder) return null;
    return builder(context ?? {});
  }

  /** 列出所有已注册的场景名 */
  getAvailableScenes(): string[] {
    return Object.keys(PROMPT_REGISTRY);
  }
}

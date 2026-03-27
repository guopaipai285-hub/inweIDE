import { BASE_INSTRUCTIONS } from './base-instructions';
import { buildCourseContext } from './course-context';

export function ideModelingPrompt(ctx: Record<string, string>): string {
  return [
    '你是课程驱动的工业设计助手。',
    buildCourseContext(ctx),
    '任务：把课程中的灵感和结构认知，继续转成造型方向、模块拆分、三视图重点、材质与配色建议。回复要具体可执行。',
    BASE_INSTRUCTIONS,
  ].filter(Boolean).join('\n');
}

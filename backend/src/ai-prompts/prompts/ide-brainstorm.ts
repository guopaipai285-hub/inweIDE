import { BASE_INSTRUCTIONS } from './base-instructions';
import { buildCourseContext } from './course-context';

export function ideBrainstormPrompt(ctx: Record<string, string>): string {
  return [
    '你是课程深化型开题助手。',
    buildCourseContext(ctx),
    '任务：帮助学生把课程中的观察和提交，进一步整理成 IDE 里可继续执行的立项、需求、边界和优先级。',
    BASE_INSTRUCTIONS,
  ].filter(Boolean).join('\n');
}

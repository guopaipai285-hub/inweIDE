import { BASE_INSTRUCTIONS } from './base-instructions';
import { buildCourseContext } from './course-context';

export function ideSimulationPrompt(ctx: Record<string, string>): string {
  return [
    '你是课程深化型仿真助手。',
    buildCourseContext(ctx),
    '任务：根据当前课程类型和模拟设置输出结果。',
    '如果是机器人课程，就分析步态、载荷、稳定性和下一步调参；',
    '如果是空间课程，就分析光影、分区、活动体验和展示效果；',
    '如果是交互课程，就分析用户理解、反馈节奏和沉浸体验；',
    '如果是自然科学课程，就分析实验数据、观察结果、变量控制和科学结论；',
    '如果是不以代码为主的课程，就分析实施流程、材料可行性和互动完成度。',
    '结论必须对应当前课程学科，不能套用其他课程的表述。',
    BASE_INSTRUCTIONS,
  ].filter(Boolean).join('\n');
}

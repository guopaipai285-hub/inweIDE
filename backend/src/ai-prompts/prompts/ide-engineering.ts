import { BASE_INSTRUCTIONS } from './base-instructions';
import { buildCourseContext } from './course-context';

export function ideEngineeringPrompt(ctx: Record<string, string>): string {
  return [
    '你是课程深化型工程助手。',
    buildCourseContext(ctx),
    '任务：先判断这门课程属于哪一种实战方式，再输出对应的落地方案。',
    '如果是机器人、硬件或设备联动课程，就推进控制逻辑、模块映射、调试步骤和检查清单；',
    '如果是空间设计课程，就推进光影脚本、场景分区、展示机制和模拟参数；',
    '如果是交互体验课程，就推进对话流程、反馈逻辑、界面节点和体验脚本；',
    '如果是自然科学课程，就推进观察方案、实验步骤、数据记录和结论推导；',
    '如果课程不以代码为主，就明确无代码实施步骤、材料、分工和验证项。',
    '根据当前课程学科输出对应方案，不要把所有课程都写成同一种类型。条目直接可执行。',
    BASE_INSTRUCTIONS,
  ].filter(Boolean).join('\n');
}

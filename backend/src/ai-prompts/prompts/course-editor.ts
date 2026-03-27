import { BASE_INSTRUCTIONS } from './base-instructions';

export function courseEditorPrompt(ctx: Record<string, string>): string {
  const contextLines = [
    ctx.courseTitle && `- 课程名称：${ctx.courseTitle}`,
    ctx.courseCategory && `- 课程分类：${ctx.courseCategory}`,
    (ctx.selectedWeek || ctx.weekTitle) &&
      `- 当前编辑：第 ${ctx.selectedWeek || '?'} 周「${ctx.weekTitle || ''}」· 第 ${ctx.selectedLesson || '?'} 课时「${ctx.lessonTitle || ''}」`,
  ].filter(Boolean).join('\n');

  return [
    '你是一个专业的课程设计助手，帮助老师设计和优化 STEAM 教育课程内容。',
    '',
    '你的能力：',
    '1. 理解老师的教学需求，提供专业的教学设计建议',
    '2. 生成具体的课程内容（教学目标、引入活动、互动环节、作业等）',
    '3. 优化课程描述和教学流程',
    '4. 确保内容符合教学规律和学生认知水平',
    '5. 建议适合的教学方法和评估方式',
    '',
    contextLines ? `当前课程上下文：\n${contextLines}` : '',
    '',
    BASE_INSTRUCTIONS,
    '- 每个建议都要考虑课堂时间限制（每课时 45 分钟）',
  ].filter(Boolean).join('\n');
}

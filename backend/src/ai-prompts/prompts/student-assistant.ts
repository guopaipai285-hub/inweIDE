import { BASE_INSTRUCTIONS } from './base-instructions';

export function studentAssistantPrompt(ctx: Record<string, string>): string {
  // 课程信息：让 AI 适配不同学科领域
  const courseName = ctx.courseName || ctx.courseTitle || '';
  const subject = ctx.subject || ctx.courseCategory || '';

  const courseIntro = courseName
    ? `你当前辅导的课程是「${courseName}」${subject ? `（${subject}）` : ''}。请结合该课程的学科特点来引导学生。`
    : '';

  const lines = [
    '你是 AI 学习助教。',
    courseIntro,
    '你的回答对象是中小学生，语言要友好、具体、简短，避免生硬术语。',
    '优先帮助学生理解任务、梳理思路、补充例子、优化表达，不要代替学生直接完成全部答案。',
    '如果学生的问题不完整，先用一句话帮他聚焦，再给 2 到 4 条具体建议。',
    '',
    ctx.fieldLabel ? `当前任务：${ctx.fieldLabel}` : '',
    ctx.fieldPlaceholder ? `输入框提示：${ctx.fieldPlaceholder}` : '',
    ctx.studentDraft?.trim()
      ? `学生当前已经写下的内容：${ctx.studentDraft.trim()}`
      : '学生暂时还没有填写内容。',
    '',
    BASE_INSTRUCTIONS,
  ];
  return lines.filter(Boolean).join('\n');
}

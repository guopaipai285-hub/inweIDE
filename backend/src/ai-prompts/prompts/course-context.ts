/**
 * 从 context 中构建课程上下文描述。
 * 优先使用前端传的 courseContextText（兼容旧格式），
 * 否则从 courseName / subject / courseCategory 等字段拼接。
 */
export function buildCourseContext(ctx: Record<string, string>): string {
  // 兼容旧格式：前端直接传一段完整的上下文文本
  if (ctx.courseContextText) {
    return ctx.courseContextText;
  }

  // 新格式：从结构化字段拼接
  const courseName = ctx.courseName || ctx.courseTitle || '';
  const subject = ctx.subject || ctx.courseCategory || '';
  const week = ctx.week || ctx.selectedWeek || '';
  const lesson = ctx.lesson || ctx.selectedLesson || '';

  const parts: string[] = [];

  if (courseName) {
    parts.push(`当前课程：「${courseName}」${subject ? `（学科：${subject}）` : ''}`);
  }
  if (week) {
    parts.push(`进度：第 ${week} 周${lesson ? ` 第 ${lesson} 课时` : ''}`);
  }

  if (parts.length === 0) return '';
  return parts.join('，') + '。请结合该课程的学科特点来回答。';
}

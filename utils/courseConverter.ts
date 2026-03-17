import { CourseConfig, WeekConfig, LessonConfig, CourseContentBlock, CourseVisibility } from '../types/course';

// 课程创建器类型定义（简化版）
export type CourseType = 'pbl' | 'standard' | 'activity' | 'club';
export type EntryDifficulty = 'easy' | 'normal' | 'advanced';

export interface CourseDraft {
  courseType: CourseType;
  preferences: {
    entryDifficulty: EntryDifficulty;
  };
  basicInfo: {
    title: string;
    subject: string;
    grade: string;
    classHours: string;
    summary: string;
    objectives: string;
  };
  integration: {
    projectId: string;
    userName: string;
  };
}

export interface WaterfallModule {
  id: string;
  phase: string;
  title: string;
  icon: string;
  tone: string;
  duration: string;
  tools: string[];
  objectives: string[];
  lessons: WaterfallLesson[];
}

export interface WaterfallLesson {
  id: string;
  order: number;
  title: string;
  duration: string;
  description: string;
  segments: LessonSegmentTemplate[];
}

export interface LessonSegmentTemplate {
  id: string;
  title: string;
  duration: string;
  description: string;
  knowledgeCard?: SegmentKnowledgeCard;
  practiceCard?: SegmentPracticeCard;
  resources?: SegmentResource[];
}

export interface SegmentKnowledgeCard {
  title: string;
  points: string[];
  media?: Array<{
    type: 'image' | 'gif' | 'video';
    title: string;
    url: string;
    note?: string;
  }>;
}

export interface SegmentPracticeCard {
  mode: 'worksheet' | 'game' | 'homework' | 'annotate';
  title: string;
  guide: string;
  worksheetPrompts?: string[];
  game?: {
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  };
  homework?: {
    textLabel: string;
    textPlaceholder: string;
    requirePhoto?: boolean;
    photoLabel?: string;
  };
}

export interface SegmentResource {
  title: string;
  url: string;
  note?: string;
  image?: string;
}

export interface CourseWaterfallTemplate {
  title: string;
  subtitle: string;
  summary: string;
  modules: WaterfallModule[];
}

/**
 * 将课程创建器的 CourseDraft 转换为主站的 CourseConfig
 */
export function convertDraftToCourseConfig(
  draft: CourseDraft,
  template: CourseWaterfallTemplate,
  userId: string
): CourseConfig {
  const courseConfig: CourseConfig = {
    id: draft.integration.projectId || `course_${Date.now()}`,
    title: draft.basicInfo.title,
    category: mapCategoryFromType(draft.courseType),
    description: draft.basicInfo.summary,
    image: '/default-course-cover.png',
    difficulty: mapDifficulty(draft.preferences.entryDifficulty),
    totalWeeks: 4,
    totalLessons: 16,
    estimatedHours: parseInt(draft.basicInfo.classHours) || 12,
    author: draft.integration.userName,
    authorId: userId,
    authorName: draft.integration.userName,
    visibility: CourseVisibility.DRAFT,
    enrolledCount: 0,
    viewCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    status: 'draft',
    weeks: convertModulesToWeeks(template.modules)
  };

  return courseConfig;
}

/**
 * 课程类型映射到分类
 */
function mapCategoryFromType(courseType: CourseType): string {
  const categoryMap: Record<CourseType, string> = {
    pbl: 'PBL项目式学习',
    standard: '标准学科课程',
    activity: '活动体验课程',
    club: '社团兴趣课程'
  };
  return categoryMap[courseType];
}

/**
 * 难度映射
 */
function mapDifficulty(difficulty: EntryDifficulty): '初级' | '中级' | '高级' | '挑战' {
  const difficultyMap: Record<EntryDifficulty, '初级' | '中级' | '高级'> = {
    easy: '初级',
    normal: '中级',
    advanced: '高级'
  };
  return difficultyMap[difficulty];
}

/**
 * 将 WaterfallModule 转换为 WeekConfig
 * 每个 module 对应一周，包含 4 个 lessons
 */
function convertModulesToWeeks(modules: WaterfallModule[]): WeekConfig[] {
  return modules.slice(0, 4).map((module, index) => {
    const weekNumber = index + 1;
    const lessons = module.lessons.slice(0, 4);

    return {
      id: `week_${weekNumber}`,
      weekNumber,
      title: module.title,
      description: module.objectives.join('；'),
      duration: `${lessons.length} 课时 / ${calculateTotalMinutes(lessons)}分钟`,
      difficulty: '初级',
      theme: {
        primary: mapToneToColor(module.tone),
        gradient: mapToneToGradient(module.tone)
      },
      lessons: lessons.map((lesson, lessonIndex) =>
        convertLessonToLessonConfig(lesson, weekNumber, lessonIndex + 1)
      )
    };
  });
}

/**
 * 计算课时总时长（分钟）
 */
function calculateTotalMinutes(lessons: WaterfallLesson[]): number {
  return lessons.reduce((total, lesson) => {
    const match = lesson.duration.match(/(\d+)/);
    return total + (match ? parseInt(match[1]) : 45);
  }, 0);
}

/**
 * 色调映射到颜色
 */
function mapToneToColor(tone: string): string {
  const colorMap: Record<string, string> = {
    teal: 'teal',
    emerald: 'emerald',
    slate: 'slate',
    amber: 'amber',
    blue: 'blue',
    purple: 'purple',
    pink: 'pink'
  };
  return colorMap[tone] || 'blue';
}

/**
 * 色调映射到渐变色
 */
function mapToneToGradient(tone: string): [string, string] {
  const gradientMap: Record<string, [string, string]> = {
    teal: ['from-teal-500', 'to-cyan-500'],
    emerald: ['from-emerald-500', 'to-green-500'],
    slate: ['from-slate-500', 'to-gray-500'],
    amber: ['from-amber-500', 'to-orange-500'],
    blue: ['from-blue-500', 'to-indigo-500'],
    purple: ['from-purple-500', 'to-pink-500'],
    pink: ['from-pink-500', 'to-rose-500']
  };
  return gradientMap[tone] || ['from-blue-500', 'to-indigo-500'];
}

/**
 * 将 WaterfallLesson 转换为 LessonConfig
 */
function convertLessonToLessonConfig(
  lesson: WaterfallLesson,
  weekNumber: number,
  lessonNumber: number
): LessonConfig {
  const lessonId = `week${weekNumber}_lesson${lessonNumber}`;

  return {
    id: lessonId,
    title: lesson.title,
    timeRange: lesson.duration || '0-45\'',
    description: lesson.description,
    sections: lesson.segments.map((segment, index) => ({
      timeRange: segment.duration,
      title: segment.title,
      blocks: convertSegmentToBlocks(segment, lessonId, index)
    })),
    requiredFields: extractRequiredFields(lesson.segments, lessonId)
  };
}

/**
 * 将 LessonSegmentTemplate 转换为 ContentBlock 数组
 */
function convertSegmentToBlocks(
  segment: LessonSegmentTemplate,
  lessonId: string,
  segmentIndex: number
): CourseContentBlock[] {
  const blocks: CourseContentBlock[] = [];

  // 添加描述文本
  if (segment.description) {
    blocks.push({
      type: 'text',
      content: segment.description
    });
  }

  // 转换知识卡片
  if (segment.knowledgeCard) {
    blocks.push({
      type: 'heading',
      level: 3,
      text: segment.knowledgeCard.title
    });

    segment.knowledgeCard.points.forEach(point => {
      blocks.push({
        type: 'text',
        content: point
      });
    });

    // 添加媒体资源
    if (segment.knowledgeCard.media) {
      segment.knowledgeCard.media.forEach(media => {
        if (media.type === 'image' || media.type === 'gif') {
          blocks.push({
            type: 'image',
            src: media.url,
            alt: media.title,
            caption: media.note
          });
        } else if (media.type === 'video') {
          blocks.push({
            type: 'video',
            src: media.url,
            title: media.title
          });
        }
      });
    }
  }

  // 转换练习卡片
  if (segment.practiceCard) {
    const practice = segment.practiceCard;
    const practiceId = `${lessonId}_practice_${segmentIndex}`;

    blocks.push({
      type: 'heading',
      level: 3,
      text: practice.title
    });

    blocks.push({
      type: 'text',
      content: practice.guide
    });

    // 根据练习模式添加不同的交互组件
    if (practice.mode === 'worksheet' && practice.worksheetPrompts) {
      practice.worksheetPrompts.forEach((prompt, i) => {
        blocks.push({
          type: 'textarea',
          id: `${practiceId}_worksheet_${i}`,
          label: prompt,
          placeholder: '请输入你的答案...',
          rows: 4
        });
      });
    } else if (practice.mode === 'game' && practice.game) {
      blocks.push({
        type: 'radio',
        id: `${practiceId}_game`,
        label: practice.game.question,
        options: practice.game.options
      });
    } else if (practice.mode === 'homework' && practice.homework) {
      blocks.push({
        type: 'textarea',
        id: `${practiceId}_homework_text`,
        label: practice.homework.textLabel,
        placeholder: practice.homework.textPlaceholder,
        rows: 6
      });

      if (practice.homework.requirePhoto) {
        blocks.push({
          type: 'upload',
          id: `${practiceId}_homework_photo`,
          label: practice.homework.photoLabel || '上传照片',
          accept: 'image/*'
        });
      }
    }
  }

  // 转换资源链接
  if (segment.resources && segment.resources.length > 0) {
    blocks.push({
      type: 'heading',
      level: 3,
      text: '相关资源'
    });

    segment.resources.forEach(resource => {
      blocks.push({
        type: 'link',
        title: resource.title,
        url: resource.url,
        description: resource.note
      });
    });
  }

  return blocks;
}

/**
 * 提取必填字段 ID
 */
function extractRequiredFields(segments: LessonSegmentTemplate[], lessonId: string): string[] {
  const requiredFields: string[] = [];

  segments.forEach((segment, segmentIndex) => {
    if (segment.practiceCard) {
      const practice = segment.practiceCard;
      const practiceId = `${lessonId}_practice_${segmentIndex}`;

      if (practice.mode === 'worksheet' && practice.worksheetPrompts) {
        practice.worksheetPrompts.forEach((_, i) => {
          requiredFields.push(`${practiceId}_worksheet_${i}`);
        });
      } else if (practice.mode === 'game') {
        requiredFields.push(`${practiceId}_game`);
      } else if (practice.mode === 'homework') {
        requiredFields.push(`${practiceId}_homework_text`);
        if (practice.homework?.requirePhoto) {
          requiredFields.push(`${practiceId}_homework_photo`);
        }
      }
    }
  });

  return requiredFields;
}

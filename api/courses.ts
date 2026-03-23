import { CourseConfig, CourseVisibility } from '../types/course';
import { readJson, writeJson } from '../storage';
import {
  createCourse as createCourseOnServer,
  fetchCourse as fetchCourseFromServer,
  fetchCourses as fetchCoursesFromServer,
  publishCourse as publishCourseOnServer,
  updateCourse as updateCourseOnServer,
} from '../apiClient';

const COURSES_STORAGE_KEY = 'futureide_courses_v1';

function normalizeCourse(raw: any): CourseConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null;

  return {
    id: raw.id,
    title: String(raw.title ?? '未命名课程'),
    category: String(raw.category ?? '未分类'),
    description: String(raw.description ?? ''),
    image: String(raw.image ?? '/default-course-cover.png'),
    difficulty: (['初级', '中级', '高级', '挑战'].includes(raw.difficulty) ? raw.difficulty : '初级') as CourseConfig['difficulty'],
    totalWeeks: Number(raw.totalWeeks ?? raw.weeks?.length ?? 0) || 0,
    totalLessons: Number(raw.totalLessons ?? 0) || 0,
    estimatedHours: Number(raw.estimatedHours ?? 0) || 0,
    author: String(raw.author ?? raw.authorName ?? ''),
    authorId: String(raw.authorId ?? ''),
    authorName: String(raw.authorName ?? raw.author ?? ''),
    visibility: (Object.values(CourseVisibility) as string[]).includes(raw.visibility) ? raw.visibility : CourseVisibility.DRAFT,
    enrolledCount: Number(raw.enrolledCount ?? 0) || 0,
    viewCount: Number(raw.viewCount ?? 0) || 0,
    createdAt: Number(raw.createdAt ?? Date.now()),
    updatedAt: Number(raw.updatedAt ?? Date.now()),
    publishedAt: raw.publishedAt ? Number(raw.publishedAt) : undefined,
    sourceTopicId: typeof raw.sourceTopicId === 'string' ? raw.sourceTopicId : undefined,
    sourceCourseType: raw.sourceCourseType,
    sourceViewPath: raw.sourceViewPath,
    status: (['draft', 'published', 'archived'].includes(raw.status) ? raw.status : 'draft') as CourseConfig['status'],
    weeks: Array.isArray(raw.weeks) ? raw.weeks : [],
  };
}

function persistMergedCourses(courses: CourseConfig[]) {
  writeJson(COURSES_STORAGE_KEY, courses);
}

function mergeCourseLists(primary: CourseConfig[], secondary: CourseConfig[]) {
  const merged = new Map<string, CourseConfig>();
  secondary.forEach((course) => merged.set(course.id, course));
  primary.forEach((course) => merged.set(course.id, course));
  return Array.from(merged.values());
}

/**
 * 获取所有课程
 */
export function getAllCourses(): CourseConfig[] {
  return readJson<CourseConfig[]>(COURSES_STORAGE_KEY, []);
}

/**
 * 获取单个课程
 */
export function getCourseById(id: string): CourseConfig | null {
  const courses = getAllCourses();
  return courses.find(c => c.id === id) || null;
}

/**
 * 保存课程（创建或更新）
 */
export function saveCourse(course: CourseConfig): void {
  const courses = getAllCourses();
  const index = courses.findIndex(c => c.id === course.id);

  if (index >= 0) {
    // 更新现有课程
    courses[index] = { ...course, updatedAt: Date.now() };
  } else {
    // 创建新课程
    courses.push(course);
  }

  writeJson(COURSES_STORAGE_KEY, courses);
}

export async function fetchAllCourses(): Promise<CourseConfig[]> {
  const localCourses = getAllCourses();

  try {
    const response = await fetchCoursesFromServer();
    const remoteCourses = Array.isArray(response?.courses)
      ? response.courses.map(normalizeCourse).filter((course): course is CourseConfig => Boolean(course))
      : [];

    if (remoteCourses.length === 0) return localCourses;

    const mergedCourses = mergeCourseLists(remoteCourses, localCourses);
    persistMergedCourses(mergedCourses);
    return mergedCourses;
  } catch {
    return localCourses;
  }
}

export async function fetchCourseById(id: string): Promise<CourseConfig | null> {
  const localCourse = getCourseById(id);

  try {
    const remote = await fetchCourseFromServer(id);
    const normalized = normalizeCourse(remote);
    if (normalized) {
      saveCourse(normalized);
      return normalized;
    }
  } catch {
    // ignore and fall back to local cache
  }

  return localCourse;
}

export async function publishCourse(course: CourseConfig): Promise<CourseConfig> {
  let serverCourseId = course.id;

  try {
    try {
      await fetchCourseFromServer(course.id);
      await updateCourseOnServer(course.id, course);
    } catch {
      const created = await createCourseOnServer(course);
      const normalizedCreated = normalizeCourse(created);
      serverCourseId = normalizedCreated?.id || course.id;
    }

    await publishCourseOnServer(serverCourseId);

    const remoteCourse = await fetchCourseFromServer(serverCourseId).catch(() => null);
    const normalizedRemote = normalizeCourse(remoteCourse);
    const savedCourse = normalizedRemote
      ? {
          ...normalizedRemote,
          sourceTopicId: course.sourceTopicId,
          sourceCourseType: course.sourceCourseType,
          sourceViewPath: course.sourceViewPath,
        }
      : {
          ...course,
          id: serverCourseId,
          status: 'published',
          visibility: CourseVisibility.PUBLIC,
        };

    saveCourse(savedCourse);
    return savedCourse;
  } catch (error) {
    throw error instanceof Error ? error : new Error('发布课程失败');
  }
}

/**
 * 删除课程
 */
export function deleteCourse(id: string): boolean {
  const courses = getAllCourses();
  const filtered = courses.filter(c => c.id !== id);

  if (filtered.length === courses.length) {
    return false; // 课程不存在
  }

  writeJson(COURSES_STORAGE_KEY, filtered);
  return true;
}

/**
 * 更新课程浏览次数
 */
export function incrementCourseViewCount(id: string): void {
  const course = getCourseById(id);
  if (course) {
    course.viewCount = (course.viewCount || 0) + 1;
    saveCourse(course);
  }
}

/**
 * 更新课程选课人数
 */
export function incrementCourseEnrollCount(id: string): void {
  const course = getCourseById(id);
  if (course) {
    course.enrolledCount = (course.enrolledCount || 0) + 1;
    saveCourse(course);
  }
}

import { CourseConfig, CourseVisibility } from '../types/course';
import { User } from '../types';
import { readJson, writeJson } from '../storage';
import {
  createCourse as createCourseOnServer,
  deleteCourse as deleteCourseOnServer,
  fetchCourse as fetchCourseFromServer,
  fetchCourses as fetchCoursesFromServer,
  publishCourse as publishCourseOnServer,
  updateCourse as updateCourseOnServer,
} from '../apiClient';
import { normalizeCourseVisibility } from '../types/course';
import { getUserSchoolScope } from '../utils/userScope';
import { canUseLocalCourseFallback, hasCloudAuthSession } from '../utils/authSession';

const COURSES_STORAGE_KEY = 'futureide_courses_v1';
const COURSE_CREATOR_WORKSPACE_KEY = 'futureide_course_creator_workspace_v2';

export type PublishCourseResult = CourseConfig & {
  publishMode: 'cloud' | 'local';
};

function normalizeCourseStatus(value: unknown): CourseConfig['status'] {
  const normalized = String(value ?? '').trim().toLowerCase();
  if (normalized === 'published') return 'published';
  if (normalized === 'archived') return 'archived';
  return 'draft';
}

function normalizeTimestamp(value: unknown, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return fallback;
}

function normalizeCourse(raw: any): CourseConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null;

  const authorName =
    typeof raw.authorName === 'string'
      ? raw.authorName
      : typeof raw.author === 'object' && raw.author?.name
        ? String(raw.author.name)
        : typeof raw.author === 'string'
          ? raw.author
          : '';
  const authorId =
    typeof raw.authorId === 'string'
      ? raw.authorId
      : typeof raw.author === 'object' && raw.author?.id
        ? String(raw.author.id)
        : '';
  const categoryName =
    typeof raw.category === 'object' && raw.category?.name
      ? String(raw.category.name)
      : String(raw.category ?? '未分类');
  const createdAt = normalizeTimestamp(raw.createdAt, Date.now());
  const updatedAt = normalizeTimestamp(raw.updatedAt, createdAt);
  const publishedAt = raw.publishedAt ? normalizeTimestamp(raw.publishedAt, updatedAt) : undefined;

  return {
    id: raw.id,
    title: String(raw.title ?? '未命名课程'),
    category: categoryName,
    description: String(raw.description ?? ''),
    image: String(raw.image ?? '/default-course-cover.png'),
    difficulty: (['初级', '中级', '高级', '挑战'].includes(raw.difficulty) ? raw.difficulty : '初级') as CourseConfig['difficulty'],
    totalWeeks: Number(raw.totalWeeks ?? raw.weeks?.length ?? 0) || 0,
    totalLessons: Number(raw.totalLessons ?? 0) || 0,
    estimatedHours: Number(raw.estimatedHours ?? 0) || 0,
    author: authorName,
    authorId,
    authorName,
    schoolScope: typeof raw.schoolScope === 'string' ? raw.schoolScope : undefined,
    visibility: normalizeCourseVisibility(raw.visibility),
    enrolledCount: Number(raw.enrolledCount ?? 0) || 0,
    viewCount: Number(raw.viewCount ?? 0) || 0,
    createdAt,
    updatedAt,
    publishedAt,
    sourceTopicId: typeof raw.sourceTopicId === 'string' ? raw.sourceTopicId : undefined,
    sourceCourseType: raw.sourceCourseType,
    sourceViewPath: raw.sourceViewPath,
    status: normalizeCourseStatus(raw.status),
    weeks: Array.isArray(raw.weeks) ? raw.weeks : [],
  };
}

function persistMergedCourses(courses: CourseConfig[]) {
  writeJson(COURSES_STORAGE_KEY, courses);
}

function getCurrentUser() {
  return readJson<User | null>('futureide_user_v2', null) ?? readJson<User | null>('futureide_user_v1', null);
}

function isCourseOwner(user: User | null | undefined, course: CourseConfig): boolean {
  if (!user) return false;
  if (course.authorId && course.authorId === user.id) return true;
  const normalizedUserName = user.name?.trim();
  const normalizedAuthorName = (course.authorName || course.author || '').trim();
  return Boolean(normalizedUserName && normalizedAuthorName && normalizedUserName === normalizedAuthorName);
}

function removeLocalCourse(id: string): boolean {
  const courses = getAllCourses();
  const filtered = courses.filter((course) => course.id !== id);
  const changed = filtered.length !== courses.length;

  if (changed) {
    writeJson(COURSES_STORAGE_KEY, filtered);
  }

  revertPublishedDraftsInWorkspace(id);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('futureide:courses-updated', {
        detail: { courseId: id, action: 'deleted' },
      }),
    );
  }
  return changed;
}

function buildLocalPublishedCourse(course: CourseConfig): CourseConfig {
  return {
    ...course,
    status: 'published',
    visibility: normalizeCourseVisibility(course.visibility),
    schoolScope: course.schoolScope,
    publishedAt: course.publishedAt ?? Date.now(),
    updatedAt: Date.now(),
  };
}

function revertPublishedDraftsInWorkspace(courseId: string) {
  if (typeof localStorage === 'undefined') return;

  const raw = localStorage.getItem(COURSE_CREATOR_WORKSPACE_KEY);
  if (!raw) return;

  try {
    const parsed = JSON.parse(raw) as {
      version?: number;
      topicsByType?: Record<string, Array<{ id: string; status?: string }>>;
      draftsByType?: Record<string, Record<string, {
        integration?: { projectId?: string };
        meta?: { status?: string; publishedAt?: string };
      }>>;
    };

    if (parsed.version !== 2 || !parsed.topicsByType || !parsed.draftsByType) return;

    let changed = false;

    Object.keys(parsed.draftsByType).forEach((courseType) => {
      const draftMap = parsed.draftsByType?.[courseType];
      const topicList = parsed.topicsByType?.[courseType];
      if (!draftMap || !topicList) return;

      Object.entries(draftMap).forEach(([topicId, draft]) => {
        if (draft?.integration?.projectId !== courseId) return;

        draftMap[topicId] = {
          ...draft,
          integration: {
            ...draft.integration,
            projectId: '',
          },
          meta: {
            ...draft.meta,
            status: 'draft',
            publishedAt: '',
          },
        };

        parsed.topicsByType![courseType] = topicList.map((topic) =>
          topic.id === topicId
            ? { ...topic, status: 'draft' }
            : topic,
        );
        changed = true;
      });
    });

    if (changed) {
      localStorage.setItem(COURSE_CREATOR_WORKSPACE_KEY, JSON.stringify(parsed));
    }
  } catch {
    // Ignore malformed local workspace cache.
  }
}

function toServerCoursePayload(course: CourseConfig) {
  return {
    title: course.title,
    description: course.description,
    image: course.image,
    difficulty: course.difficulty,
    totalWeeks: course.totalWeeks,
    totalLessons: course.totalLessons,
    estimatedHours: course.estimatedHours,
    weeks: course.weeks,
    category: course.category,
    authorName: course.authorName || course.author,
    schoolScope: course.schoolScope,
    visibility: course.visibility,
    status: course.status,
    publishedAt: course.publishedAt,
  };
}

function mergeCourseLists(primary: CourseConfig[], secondary: CourseConfig[]) {
  const merged = new Map<string, CourseConfig>();

  const mergeCoursePair = (incoming: CourseConfig, existing?: CourseConfig) => {
    if (!existing) return incoming;

    const preserveLocalVisibility =
      existing.status === 'published' &&
      [CourseVisibility.PRIVATE, CourseVisibility.SCHOOL].includes(existing.visibility);

    const newer = (incoming.updatedAt || 0) > (existing.updatedAt || 0) ? incoming : existing;
    const older = newer === incoming ? existing : incoming;

    return {
      ...older,
      ...newer,
      visibility: preserveLocalVisibility ? existing.visibility : newer.visibility,
      sourceTopicId: newer.sourceTopicId ?? older.sourceTopicId,
      sourceCourseType: newer.sourceCourseType ?? older.sourceCourseType,
      sourceViewPath: newer.sourceViewPath ?? older.sourceViewPath,
      schoolScope: newer.schoolScope ?? older.schoolScope,
      publishedAt: newer.publishedAt ?? older.publishedAt,
      weeks: newer.weeks?.length ? newer.weeks : older.weeks,
    };
  };

  secondary.forEach((course) => merged.set(course.id, course));
  primary.forEach((course) => {
    merged.set(course.id, mergeCoursePair(course, merged.get(course.id)));
  });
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

export async function publishCourse(course: CourseConfig): Promise<PublishCourseResult> {
  let serverCourseId = course.id;
  const courseWithScope = {
    ...course,
    schoolScope: course.schoolScope || getUserSchoolScope(
      readJson('futureide_user_v2', null) ?? readJson('futureide_user_v1', null),
    ),
  };
  const serverCoursePayload = toServerCoursePayload({
    ...courseWithScope,
    status: 'published' as const,
    publishedAt: courseWithScope.publishedAt ?? Date.now(),
  });

  if (!hasCloudAuthSession() && canUseLocalCourseFallback()) {
    const localPublishedCourse = buildLocalPublishedCourse({
      ...courseWithScope,
      id: serverCourseId,
      publishedAt: courseWithScope.publishedAt ?? Date.now(),
    });
    saveCourse(localPublishedCourse);
    return {
      ...localPublishedCourse,
      publishMode: 'local',
    };
  }

  if (!hasCloudAuthSession()) {
    throw new Error('云端登录已失效，请退出后重新登录，再发布课程。');
  }

  try {
    try {
      await fetchCourseFromServer(course.id);
      await updateCourseOnServer(course.id, serverCoursePayload);
    } catch {
      const created = await createCourseOnServer(serverCoursePayload);
      const normalizedCreated = normalizeCourse(created);
      serverCourseId = normalizedCreated?.id || course.id;
      await updateCourseOnServer(serverCourseId, serverCoursePayload).catch(() => null);
    }

    await publishCourseOnServer(serverCourseId);

    const remoteCourse = await fetchCourseFromServer(serverCourseId).catch(() => null);
    const normalizedRemote = normalizeCourse(remoteCourse);
    const savedCourse = normalizedRemote
      ? {
          ...normalizedRemote,
          visibility: courseWithScope.visibility,
          status: 'published' as const,
          sourceTopicId: courseWithScope.sourceTopicId,
          sourceCourseType: courseWithScope.sourceCourseType,
          sourceViewPath: courseWithScope.sourceViewPath,
          schoolScope: courseWithScope.schoolScope,
        }
      : {
          ...courseWithScope,
          id: serverCourseId,
          status: 'published' as const,
          visibility: normalizeCourseVisibility(courseWithScope.visibility),
        };

    saveCourse(savedCourse);
    return {
      ...savedCourse,
      publishMode: 'cloud',
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (/401|unauthorized|未授权|jwt|token/i.test(message)) {
      throw new Error('云端登录已失效，请退出后重新登录，再发布课程。');
    }
    if (
      canUseLocalCourseFallback() &&
      (/请求失败|Failed to fetch|NetworkError|404|找不到|Couldn't connect/i.test(message) || !message)
    ) {
      const localPublishedCourse = buildLocalPublishedCourse({
        ...courseWithScope,
        id: serverCourseId,
        publishedAt: courseWithScope.publishedAt ?? Date.now(),
      });
      saveCourse(localPublishedCourse);
      return {
        ...localPublishedCourse,
        publishMode: 'local',
      };
    }
    throw error instanceof Error ? error : new Error('发布课程失败');
  }
}

/**
 * 删除课程
 */
export async function deleteCourse(id: string): Promise<boolean> {
  const existingCourse = getCourseById(id);

  if (!hasCloudAuthSession() && canUseLocalCourseFallback()) {
    return removeLocalCourse(id);
  }

  if (!hasCloudAuthSession()) {
    throw new Error('云端登录已失效，请退出后重新登录，再删除课程。');
  }

  try {
    await deleteCourseOnServer(id);
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (/401|unauthorized|未授权|jwt|token/i.test(message)) {
      throw new Error('云端登录已失效，请退出后重新登录，再删除课程。');
    }
    if (/无权|权限|403/.test(message)) {
      throw error instanceof Error ? error : new Error('无权删除此课程');
    }
    if (
      existingCourse &&
      isCourseOwner(getCurrentUser(), existingCourse) &&
      (/请求失败|Failed to fetch|NetworkError|课程不存在|404|找不到|Couldn't connect/i.test(message) || !message)
    ) {
      return removeLocalCourse(id);
    }
    throw error instanceof Error ? error : new Error('删除课程失败');
  }

  removeLocalCourse(id);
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

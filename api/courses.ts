import { CourseConfig } from '../types/course';
import { readJson, writeJson } from '../storage';

const COURSES_STORAGE_KEY = 'futureide_courses_v1';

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


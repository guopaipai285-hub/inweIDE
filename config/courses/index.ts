import { CourseConfig } from '../../types/course';
import { hexapodRobotCourse } from './hexapod-robot';
import { getAllCourses as getCoursesFromStorage, saveCourse as saveCourseToStorage } from '../../api/courses';

// 课程注册表（从配置文件或数据库加载）
const courseRegistry: Map<string, CourseConfig> = new Map();

// 初始化：注册内置课程和从 localStorage 加载的课程
registerCourse(hexapodRobotCourse);
loadCoursesFromLocalStorage();

// 从 localStorage 加载课程
function loadCoursesFromLocalStorage() {
  const courses = getCoursesFromStorage();
  courses.forEach(course => {
    courseRegistry.set(course.id, course);
  });
}

// 获取课程配置
export function getCourseConfig(courseId: string): CourseConfig | null {
  return courseRegistry.get(courseId) || null;
}

// 获取所有课程列表
export function getAllCourses(): CourseConfig[] {
  return Array.from(courseRegistry.values());
}

// 获取已发布的课程
export function getPublishedCourses(): CourseConfig[] {
  return Array.from(courseRegistry.values()).filter(c => c.status === 'published');
}

// 注册课程（用于动态添加课程）
export function registerCourse(config: CourseConfig) {
  courseRegistry.set(config.id, config);
}

// 更新课程
export function updateCourse(courseId: string, updates: Partial<CourseConfig>) {
  const existing = courseRegistry.get(courseId);
  if (existing) {
    courseRegistry.set(courseId, { ...existing, ...updates, updatedAt: Date.now() });
  }
}

// 删除课程
export function deleteCourse(courseId: string) {
  courseRegistry.delete(courseId);
}

// 从服务器加载课程配置（已废弃，改用 localStorage）
export async function loadCoursesFromServer() {
  // 已改用 localStorage，此函数保留以兼容旧代码
  loadCoursesFromLocalStorage();
}

// 保存课程到 localStorage
export async function saveCourseToServer(config: CourseConfig) {
  try {
    // 保存到 localStorage
    saveCourseToStorage(config);
    // 同时更新内存中的注册表
    registerCourse(config);
  } catch (error) {
    console.error('Failed to save course:', error);
    throw error;
  }
}

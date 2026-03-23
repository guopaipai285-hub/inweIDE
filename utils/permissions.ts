import { User, UserRole, UserPermissions } from '../types';
import { CourseConfig, CourseVisibility } from '../types/course';

function isCourseOwner(user: User, course: CourseConfig): boolean {
  if (course.authorId && course.authorId === user.id) {
    return true;
  }

  const normalizedUserName = user.name?.trim();
  const normalizedAuthorName = (course.authorName || course.author || '').trim();

  return Boolean(normalizedUserName && normalizedAuthorName && normalizedUserName === normalizedAuthorName);
}

/**
 * 创建默认权限
 */
export function createUserPermissions(role: UserRole): UserPermissions {
  switch (role) {
    case UserRole.STUDENT:
      return {
        canCreateCourse: false,
        canEditOwnCourse: false,
        canViewPublicCourse: true,
        canManageCategories: false,
        canSubmitWork: true
      };
    case UserRole.TEACHER:
      return {
        canCreateCourse: true,
        canEditOwnCourse: true,
        canViewPublicCourse: true,
        canManageCategories: false,
        canSubmitWork: false
      };
    case UserRole.ADMIN:
      return {
        canCreateCourse: true,
        canEditOwnCourse: true,
        canViewPublicCourse: true,
        canManageCategories: true,
        canSubmitWork: false
      };
  }
}

/**
 * 检查是否可以编辑课程
 */
export function canEditCourse(user: User, course: CourseConfig): boolean {
  // 兼容旧数据：如果没有 role 枚举，尝试从字符串判断
  const userRole = user.role || (user.role as any);

  if (userRole === UserRole.ADMIN || (typeof userRole === 'string' && userRole.includes('管理员'))) {
    return true;
  }
  if (userRole === UserRole.TEACHER || (typeof userRole === 'string' && userRole.includes('教师'))) {
    return isCourseOwner(user, course);
  }
  return false;
}

/**
 * 检查是否可以删除课程
 */
export function canDeleteCourse(user: User, course: CourseConfig): boolean {
  if (user.role === UserRole.ADMIN) return true;
  if (user.role === UserRole.TEACHER) {
    return isCourseOwner(user, course);
  }
  return false;
}

/**
 * 检查是否可以查看课程
 */
export function canViewCourse(user: User, course: CourseConfig): boolean {
  // 公开且已发布的课程所有人可见
  if (course.visibility === CourseVisibility.PUBLIC && course.status === 'published') {
    return true;
  }
  // 作者可以查看自己的所有课程
  if (isCourseOwner(user, course)) {
    return true;
  }
  // 管理员可以查看所有课程
  if (user.role === UserRole.ADMIN) {
    return true;
  }
  return false;
}

/**
 * 获取用户可见的课程列表
 */
export function getVisibleCourses(user: User, allCourses: CourseConfig[]): CourseConfig[] {
  return allCourses.filter(course => canViewCourse(user, course));
}

/**
 * 获取用户自己创建的课程
 */
export function getOwnCourses(user: User, allCourses: CourseConfig[]): CourseConfig[] {
  return allCourses.filter(course => isCourseOwner(user, course));
}

/**
 * 检查是否可以管理分类
 */
export function canManageCategories(user: User): boolean {
  // 如果没有 permissions 字段，根据角色判断
  if (!user.permissions) {
    return user.role === UserRole.ADMIN;
  }
  return user.permissions.canManageCategories;
}

import { User, UserRole } from '../types';
import { CourseConfig, CourseVisibility } from '../types/course';
import { readJson, writeJson } from '../storage';
import { generateUserId, createUserPermissions } from './userFactory';

/**
 * 迁移旧用户数据
 */
export function migrateUserData(): User | null {
  const oldUser = readJson<any>('futureide_user_v1', null);
  if (!oldUser) return null;

  // 如果已经是新格式，直接返回
  if (oldUser.id && oldUser.permissions) {
    return oldUser as User;
  }

  // 判断旧角色
  let role: UserRole = UserRole.STUDENT;
  if (oldUser.role?.includes('教师')) {
    role = UserRole.TEACHER;
  } else if (oldUser.role?.includes('管理员')) {
    role = UserRole.ADMIN;
  }

  // 创建新用户对象
  const newUser: User = {
    id: oldUser.id || generateUserId(),
    name: oldUser.name,
    studentId: oldUser.studentId,
    email: oldUser.email,
    gender: oldUser.gender,
    age: oldUser.age,
    avatar: oldUser.avatar,
    role: role,
    permissions: createUserPermissions(role),
    level: oldUser.level || 1,
    points: oldUser.points || 0,
    projectsCompleted: oldUser.projectsCompleted || 0,
    createdAt: oldUser.createdAt || Date.now(),
    updatedAt: Date.now()
  };

  // 如果是教师，尝试迁移教师信息
  if (role === UserRole.TEACHER && oldUser.teacherProfile) {
    newUser.teacherProfile = oldUser.teacherProfile;
  }

  // 如果是学生，尝试迁移学生信息
  if (role === UserRole.STUDENT && oldUser.studentProfile) {
    newUser.studentProfile = oldUser.studentProfile;
  }

  // 保存新格式
  writeJson('futureide_user_v2', newUser);
  return newUser;
}

/**
 * 迁移课程数据
 */
export function migrateCourseData(systemUserId: string): void {
  const courses = readJson<CourseConfig[]>('futureide_courses_v1', []);

  const migratedCourses = courses.map(course => {
    // 如果已经有 authorId，说明已经迁移过
    if (course.authorId) {
      return course;
    }

    // 迁移旧课程数据
    return {
      ...course,
      authorId: systemUserId,
      authorName: course.author || '系统',
      visibility: CourseVisibility.PUBLIC,
      enrolledCount: 0,
      viewCount: 0,
      updatedAt: Date.now()
    };
  });

  writeJson('futureide_courses_v1', migratedCourses);
}

/**
 * 获取用户存储键（优先使用 v2）
 */
export function getUserStorageKey(): string {
  const v2User = readJson<User | null>('futureide_user_v2', null);
  if (v2User) return 'futureide_user_v2';

  const v1User = readJson<any>('futureide_user_v1', null);
  if (v1User) return 'futureide_user_v1';

  return 'futureide_user_v2'; // 默认使用 v2
}

import { User, UserRole } from '../types';
import { createUserPermissions } from './permissions';
import { getAvatarUrl } from './avatars';

// 导出 createUserPermissions 供 migration.ts 使用
export { createUserPermissions };

/**
 * 生成用户ID
 */
export function generateUserId(): string {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 创建学生用户
 */
export function createStudentUser(data: {
  name: string;
  studentId: string;
  gender: '男' | '女' | '其他';
  age: number;
  avatar: string;
  grade: string;
  major: string;
  class?: string;
  schoolName?: string;
}): User {
  return {
    id: generateUserId(),
    name: data.name,
    studentId: data.studentId,
    gender: data.gender,
    age: data.age,
    avatar: data.avatar,
    role: UserRole.STUDENT,
    permissions: createUserPermissions(UserRole.STUDENT),
    studentProfile: {
      grade: data.grade,
      major: data.major,
      class: data.class || '',
      schoolName: data.schoolName?.trim() || ''
    },
    level: 1,
    points: 0,
    projectsCompleted: 0,
    coursesEnrolled: 0,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}

/**
 * 创建教师用户
 */
export function createTeacherUser(data: {
  name: string;
  studentId: string;
  gender: '男' | '女' | '其他';
  age: number;
  avatar: string;
  title: string;
  department: string;
  bio?: string;
  specialties?: string[];
  schoolName?: string;
}): User {
  return {
    id: generateUserId(),
    name: data.name,
    studentId: data.studentId,
    gender: data.gender,
    age: data.age,
    avatar: data.avatar,
    role: UserRole.TEACHER,
    permissions: createUserPermissions(UserRole.TEACHER),
    teacherProfile: {
      title: data.title,
      department: data.department,
      schoolName: data.schoolName?.trim() || data.department.trim(),
      bio: data.bio || '',
      specialties: data.specialties || []
    },
    level: 1,
    points: 0,
    projectsCompleted: 0,
    coursesCreated: 0,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}

/**
 * 创建管理员用户
 */
export function createAdminUser(
  name: string,
  passwordHash: string
): User {
  return {
    id: generateUserId(),
    name,
    studentId: 'ADMIN-0001',
    email: 'admin@futureide.com',
    gender: '其他',
    age: 30,
    avatar: getAvatarUrl({ gender: '其他', role: UserRole.ADMIN, seed: `${name}-admin` }),
    role: UserRole.ADMIN,
    permissions: createUserPermissions(UserRole.ADMIN),
    passwordHash,
    level: 10,
    points: 0,
    projectsCompleted: 0,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}

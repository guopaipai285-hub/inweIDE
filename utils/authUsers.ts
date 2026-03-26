import { readJson, writeJson } from '../storage';
import { User, UserRole } from '../types';
import { markManagedStudentAccountActivated } from './classAccountRegistry';
import { createUserPermissions, generateUserId } from './userFactory';

const REGISTERED_USERS_KEY = 'futureide_registered_users_v1';

type RegisteredUsersMap = Record<string, User>;

function toTimestamp(value: unknown): number {
  if (typeof value === 'number' && !isNaN(value)) return value;
  if (typeof value === 'string') {
    const ms = new Date(value).getTime();
    if (!isNaN(ms)) return ms;
  }
  return Date.now();
}

function getLocalVisitDay(timestamp: number): string {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function mergeVisitDays(existing: string[] | undefined, incoming: string[] | undefined, now: number): string[] {
  const merged = new Set<string>([...(existing ?? []), ...(incoming ?? []), getLocalVisitDay(now)]);
  return Array.from(merged).sort();
}

function mapRole(role: unknown, fallback: UserRole = UserRole.STUDENT): UserRole {
  if (role === UserRole.STUDENT || role === 'STUDENT' || role === 'student' || role === '学生') {
    return UserRole.STUDENT;
  }
  if (role === UserRole.TEACHER || role === 'TEACHER' || role === 'teacher' || role === '教师') {
    return UserRole.TEACHER;
  }
  if (role === UserRole.ADMIN || role === 'ADMIN' || role === 'admin' || role === '管理员') {
    return UserRole.ADMIN;
  }
  return fallback;
}

function mapGender(gender: unknown, fallback: User['gender'] = '其他'): User['gender'] {
  if (gender === '男' || gender === 'MALE' || gender === 'male') return '男';
  if (gender === '女' || gender === 'FEMALE' || gender === 'female') return '女';
  if (gender === '其他' || gender === 'OTHER' || gender === 'other') return '其他';
  return fallback;
}

export function getRegisteredUsers(): RegisteredUsersMap {
  return readJson<RegisteredUsersMap>(REGISTERED_USERS_KEY, {});
}

export function getRegisteredUsersByRole(role?: UserRole): User[] {
  const users = Object.values(getRegisteredUsers());
  if (!role) return users;
  return users.filter((user) => user.role === role);
}

export function getRegisteredUserByStudentId(studentId: string): User | null {
  if (!studentId.trim()) return null;
  const users = getRegisteredUsers();
  return users[studentId.trim()] ?? null;
}

export function saveRegisteredUser(user: User): User {
  const users = getRegisteredUsers();
  const existingUser = users[user.studentId];
  const now = Date.now();
  const normalizedUser: User = {
    ...existingUser,
    ...user,
    updatedAt: now,
    visitDays: mergeVisitDays(existingUser?.visitDays, user.visitDays, now),
  };
  users[user.studentId] = normalizedUser;
  writeJson(REGISTERED_USERS_KEY, users);
  if (normalizedUser.role === UserRole.STUDENT) {
    markManagedStudentAccountActivated(normalizedUser.name, normalizedUser.studentId);
  }
  return normalizedUser;
}

export function normalizeAuthUser(rawUser: Partial<User> | null | undefined, existingUser?: User | null): User {
  const role = mapRole(rawUser?.role, existingUser?.role ?? UserRole.STUDENT);
  const now = Date.now();

  return {
    id: rawUser?.id ?? existingUser?.id ?? generateUserId(),
    name: rawUser?.name ?? existingUser?.name ?? '未命名用户',
    studentId: rawUser?.studentId ?? existingUser?.studentId ?? '',
    email: rawUser?.email ?? existingUser?.email,
    gender: mapGender(rawUser?.gender, existingUser?.gender ?? '其他'),
    age: Number(rawUser?.age ?? existingUser?.age ?? (role === UserRole.TEACHER ? 30 : 13)),
    avatar: rawUser?.avatar ?? existingUser?.avatar ?? '',
    role,
    permissions: existingUser?.permissions ?? createUserPermissions(role),
    passwordHash: rawUser?.passwordHash ?? existingUser?.passwordHash,
    teacherProfile: role === UserRole.TEACHER ? (rawUser?.teacherProfile ?? existingUser?.teacherProfile) : undefined,
    studentProfile: role === UserRole.STUDENT ? (rawUser?.studentProfile ?? existingUser?.studentProfile) : undefined,
    level: Number(rawUser?.level ?? existingUser?.level ?? 1),
    points: Number(rawUser?.points ?? existingUser?.points ?? 0),
    projectsCompleted: Number(rawUser?.projectsCompleted ?? existingUser?.projectsCompleted ?? 0),
    coursesCreated: role === UserRole.TEACHER || role === UserRole.ADMIN
      ? Number(rawUser?.coursesCreated ?? existingUser?.coursesCreated ?? 0)
      : undefined,
    coursesEnrolled: role === UserRole.STUDENT
      ? Number(rawUser?.coursesEnrolled ?? existingUser?.coursesEnrolled ?? 0)
      : undefined,
    createdAt: toTimestamp(rawUser?.createdAt ?? existingUser?.createdAt ?? now),
    updatedAt: toTimestamp(rawUser?.updatedAt ?? now),
    lastLoginAt: toTimestamp(rawUser?.lastLoginAt ?? existingUser?.lastLoginAt ?? now),
    visitDays: mergeVisitDays(existingUser?.visitDays, rawUser?.visitDays, now),
  };
}

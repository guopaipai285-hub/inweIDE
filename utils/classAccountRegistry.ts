import { readJson, writeJson } from '../storage';
import { TeacherManagedClass, TeacherManagedStudentAccount, User, UserRole } from '../types';

const REGISTERED_USERS_KEY = 'futureide_registered_users_v1';

type TeacherDashboardStore = {
  classes: TeacherManagedClass[];
  accountRequests?: unknown[];
};

function getTeacherDashboardStorageKey(userId: string) {
  return `futureide_teacher_dashboard_v1_${userId}`;
}

function normalizeTeacherManagedClass(raw: TeacherManagedClass): TeacherManagedClass {
  return {
    ...raw,
    createdAt: raw.createdAt ?? Date.now(),
    schoolName: raw.schoolName ?? '',
    studentAccounts: Array.isArray(raw.studentAccounts) ? raw.studentAccounts : [],
  };
}

function formatDateStamp(timestamp: number) {
  const date = new Date(timestamp);
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

function compactToken(value: string) {
  return value.replace(/\s+/g, '').trim();
}

export function normalizeClassCode(value: string) {
  return compactToken(value).replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}

export function buildGradeCode(value: string) {
  const digits = (value.match(/\d+/g) || []).join('');
  if (digits) {
    return String(Number(digits)).padStart(2, '0');
  }

  const map: Record<string, number> = {
    零: 0,
    一: 1,
    二: 2,
    两: 2,
    三: 3,
    四: 4,
    五: 5,
    六: 6,
    七: 7,
    八: 8,
    九: 9,
  };
  const chinese = value.replace(/[^\u4e00-\u9fa5]/g, '');
  if (!chinese) return '00';

  const gradeToken = chinese.match(/[零一二两三四五六七八九十]+/)?.[0] || '';
  if (!gradeToken) return '00';

  let resolved = 0;
  if (gradeToken.includes('十')) {
    const [left, right] = gradeToken.split('十');
    const tens = left ? (map[left] ?? 0) : 1;
    const ones = right ? (map[right] ?? 0) : 0;
    resolved = tens * 10 + ones;
  } else {
    resolved = map[gradeToken] ?? 0;
  }

  if (!resolved) return '00';
  return String(resolved).padStart(2, '0');
}

function getAllTeacherUsers() {
  const users = readJson<Record<string, User>>(REGISTERED_USERS_KEY, {});
  return Object.values(users).filter((user) => user.role === UserRole.TEACHER);
}

export function buildManagedStudentId(classItem: TeacherManagedClass, serialNumber: number) {
  const classCode = normalizeClassCode(classItem.accountPrefix || classItem.name || 'AIKE');
  const gradeCode = buildGradeCode(classItem.grade || '');
  return `${classCode}${gradeCode}${String(serialNumber).padStart(3, '0')}`;
}

export function parseStudentNamesInput(input: string) {
  return input
    .split(/[、，,\n\r\t ]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function createStudentAccountsForClass(
  classItem: TeacherManagedClass,
  names: string[],
): TeacherManagedStudentAccount[] {
  const normalizedClass = normalizeTeacherManagedClass(classItem);
  const existingAccounts = normalizedClass.studentAccounts ?? [];
  const nextSerialStart = existingAccounts.reduce((max, item) => Math.max(max, item.serialNumber || 0), 0) + 1;

  return names.map((name, index) => {
    const serialNumber = nextSerialStart + index;
    return {
      id: `student-account-${normalizedClass.id}-${Date.now()}-${serialNumber}-${index}`,
      name,
      studentId: buildManagedStudentId(normalizedClass, serialNumber),
      serialNumber,
      status: 'pending',
      createdAt: Date.now(),
    };
  });
}

export function getAllManagedClasses(): TeacherManagedClass[] {
  return getAllTeacherUsers().flatMap((teacher) => {
    const storageKey = getTeacherDashboardStorageKey(teacher.id);
    const stored = readJson<TeacherDashboardStore>(storageKey, {
      classes: teacher.teacherProfile?.management?.classes ?? [],
      accountRequests: teacher.teacherProfile?.management?.accountRequests ?? [],
    });
    return (stored.classes ?? []).map((item) => normalizeTeacherManagedClass(item));
  });
}

export function findManagedStudentAccount(name: string, studentId: string) {
  const trimmedName = name.trim();
  const trimmedStudentId = studentId.trim();
  if (!trimmedName || !trimmedStudentId) return null;

  for (const classItem of getAllManagedClasses()) {
    for (const account of classItem.studentAccounts ?? []) {
      if (account.studentId !== trimmedStudentId) continue;
      if (account.name.trim() !== trimmedName) continue;
      return { classItem, account };
    }
  }

  return null;
}

export function markManagedStudentAccountActivated(name: string, studentId: string) {
  const trimmedName = name.trim();
  const trimmedStudentId = studentId.trim();
  if (!trimmedName || !trimmedStudentId) return false;

  let changed = false;

  getAllTeacherUsers().forEach((teacher) => {
    const storageKey = getTeacherDashboardStorageKey(teacher.id);
    const stored = readJson<TeacherDashboardStore>(storageKey, {
      classes: teacher.teacherProfile?.management?.classes ?? [],
      accountRequests: teacher.teacherProfile?.management?.accountRequests ?? [],
    });

    let teacherChanged = false;

    const nextClasses = (stored.classes ?? []).map((classItem) => {
      const normalizedClass = normalizeTeacherManagedClass(classItem);
      let classChanged = false;
      const nextAccounts = (normalizedClass.studentAccounts ?? []).map((account) => {
        if (account.studentId !== trimmedStudentId || account.name.trim() !== trimmedName) {
          return account;
        }
        if (account.status === 'activated') return account;
        classChanged = true;
        teacherChanged = true;
        changed = true;
        return {
          ...account,
          status: 'activated' as const,
          activatedAt: Date.now(),
        };
      });

      return classChanged ? { ...normalizedClass, studentAccounts: nextAccounts } : normalizedClass;
    });

    if (teacherChanged) {
      writeJson(storageKey, {
        ...stored,
        classes: nextClasses,
      });
    }
  });

  return changed;
}

export function generateFreeStudentId() {
  const dateToken = formatDateStamp(Date.now());
  const randomToken = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `FREE${dateToken}${randomToken}`;
}

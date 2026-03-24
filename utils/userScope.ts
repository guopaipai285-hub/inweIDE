import { User } from '../types';

function normalizeScopeValue(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function getUserSchoolScope(user: User | null | undefined): string {
  if (!user) return '';

  const candidates = [
    user.teacherProfile?.schoolName,
    user.teacherProfile?.department,
    user.studentProfile?.schoolName,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return normalizeScopeValue(candidate);
    }
  }

  return '';
}

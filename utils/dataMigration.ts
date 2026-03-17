// 数据迁移工具：从 localStorage 迁移到后端数据库

import { User } from './types';
import {
  registerUser,
  loginUser,
  saveProjectProgress,
  saveProjectSubmissions,
  saveIdeProgress,
  enrollCourse,
} from './apiClient';

export interface MigrationResult {
  success: boolean;
  message: string;
  details?: {
    user?: boolean;
    courses?: number;
    progress?: number;
    submissions?: number;
    ideProgress?: number;
  };
}

/**
 * 迁移用户数据
 */
async function migrateUser(user: User): Promise<boolean> {
  try {
    // 尝试注册用户
    await registerUser({
      name: user.name,
      studentId: user.studentId,
      email: user.email,
      gender: user.gender,
      age: user.age,
      avatar: user.avatar,
      role: user.role,
    });
    return true;
  } catch (err: any) {
    // 如果用户已存在，尝试登录
    if (err.message.includes('已被注册')) {
      try {
        await loginUser(user.studentId);
        return true;
      } catch (loginErr) {
        console.error('用户登录失败:', loginErr);
        return false;
      }
    }
    console.error('用户迁移失败:', err);
    return false;
  }
}

/**
 * 迁移学习进度
 */
async function migrateProgress(userId: string): Promise<number> {
  let count = 0;

  try {
    const progressKey = 'futureide_progress_v1';
    const progressData = localStorage.getItem(progressKey);

    if (!progressData) {
      return 0;
    }

    const progressMap = JSON.parse(progressData);

    for (const [key, data] of Object.entries(progressMap)) {
      const match = key.match(/^(.+)_(.+)$/);
      if (!match) continue;

      const [, uid, courseId] = match;
      if (uid !== userId) continue;

      try {
        await saveProjectProgress(userId, courseId, data as any);
        count++;
      } catch (err) {
        console.error(`进度迁移失败 (${courseId}):`, err);
      }
    }
  } catch (err) {
    console.error('进度数据解析失败:', err);
  }

  return count;
}

/**
 * 迁移作业提交
 */
async function migrateSubmissions(userId: string): Promise<number> {
  let count = 0;

  try {
    const submissionsKey = 'futureide_submissions_v1';
    const submissionsData = localStorage.getItem(submissionsKey);

    if (!submissionsData) {
      return 0;
    }

    const submissionsMap = JSON.parse(submissionsData);

    for (const [key, data] of Object.entries(submissionsMap)) {
      const match = key.match(/^(.+)_(.+)$/);
      if (!match) continue;

      const [, uid, courseId] = match;
      if (uid !== userId) continue;

      try {
        await saveProjectSubmissions(userId, courseId, data as any);
        count++;
      } catch (err) {
        console.error(`作业迁移失败 (${courseId}):`, err);
      }
    }
  } catch (err) {
    console.error('作业数据解析失败:', err);
  }

  return count;
}

/**
 * 迁移 IDE 进度
 */
async function migrateIdeProgress(userId: string): Promise<number> {
  let count = 0;

  try {
    const ideKey = 'futureide_ide_progress_v1';
    const ideData = localStorage.getItem(ideKey);

    if (!ideData) {
      return 0;
    }

    const ideMap = JSON.parse(ideData);

    for (const [key, data] of Object.entries(ideMap)) {
      const match = key.match(/^(.+)_(.+)$/);
      if (!match) continue;

      const [, uid, courseId] = match;
      if (uid !== userId) continue;

      try {
        await saveIdeProgress(userId, courseId, data as any);
        count++;
      } catch (err) {
        console.error(`IDE 进度迁移失败 (${courseId}):`, err);
      }
    }
  } catch (err) {
    console.error('IDE 数据解析失败:', err);
  }

  return count;
}

/**
 * 主迁移函数
 */
export async function migrateLocalStorageToBackend(user: User): Promise<MigrationResult> {
  try {
    console.log('开始数据迁移...');

    // 1. 迁移用户
    const userMigrated = await migrateUser(user);
    if (!userMigrated) {
      return {
        success: false,
        message: '用户迁移失败',
      };
    }

    // 2. 迁移学习进度
    const progressCount = await migrateProgress(user.id);

    // 3. 迁移作业提交
    const submissionsCount = await migrateSubmissions(user.id);

    // 4. 迁移 IDE 进度
    const ideProgressCount = await migrateIdeProgress(user.id);

    const totalMigrated = progressCount + submissionsCount + ideProgressCount;

    console.log('数据迁移完成:', {
      progress: progressCount,
      submissions: submissionsCount,
      ideProgress: ideProgressCount,
    });

    return {
      success: true,
      message: `成功迁移 ${totalMigrated} 项数据`,
      details: {
        user: true,
        progress: progressCount,
        submissions: submissionsCount,
        ideProgress: ideProgressCount,
      },
    };
  } catch (err: any) {
    console.error('数据迁移失败:', err);
    return {
      success: false,
      message: err.message || '数据迁移失败',
    };
  }
}

/**
 * 检查是否需要迁移
 */
export function needsMigration(): boolean {
  // 检查是否有 localStorage 数据
  const hasProgress = !!localStorage.getItem('futureide_progress_v1');
  const hasSubmissions = !!localStorage.getItem('futureide_submissions_v1');
  const hasIdeProgress = !!localStorage.getItem('futureide_ide_progress_v1');

  // 检查是否已迁移
  const migrated = localStorage.getItem('futureide_migrated_to_backend');

  return (hasProgress || hasSubmissions || hasIdeProgress) && !migrated;
}

/**
 * 标记已迁移
 */
export function markAsMigrated() {
  localStorage.setItem('futureide_migrated_to_backend', 'true');
}

/**
 * 清除 localStorage 数据（迁移后可选）
 */
export function clearLocalStorageData() {
  const keysToRemove = [
    'futureide_progress_v1',
    'futureide_submissions_v1',
    'futureide_ide_progress_v1',
  ];

  keysToRemove.forEach(key => {
    localStorage.removeItem(key);
  });

  console.log('已清除 localStorage 数据');
}

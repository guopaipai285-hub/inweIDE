import React, { useMemo, useState } from 'react';
import { loginUser } from '../apiClient';
import { User, UserRole } from '../types';
import { getRegisteredUserByStudentId, getRegisteredUsersByRole, normalizeAuthUser, saveRegisteredUser } from '../utils/authUsers';
import { setAuthSessionMode } from '../utils/authSession';

interface UserLoginFormProps {
  role: UserRole.STUDENT | UserRole.TEACHER;
  onSubmit: (user: User) => void;
  onBack: () => void;
}

const TITLES = {
  [UserRole.STUDENT]: '学生登录',
  [UserRole.TEACHER]: '教师登录',
};

const FIELD_LABELS = {
  [UserRole.STUDENT]: '学号',
  [UserRole.TEACHER]: '账号 / 工号',
};

export default function UserLoginForm({ role, onSubmit, onBack }: UserLoginFormProps) {
  const [studentId, setStudentId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [offlineCandidate, setOfflineCandidate] = useState<User | null>(null);

  const recentUsers = useMemo(
    () => getRegisteredUsersByRole(role).slice().sort((a, b) => (b.lastLoginAt ?? 0) - (a.lastLoginAt ?? 0)).slice(0, 4),
    [role]
  );

  const fillStudentId = (value: string) => {
    setStudentId(value);
    setError('');
    setOfflineCandidate(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedStudentId = studentId.trim();
    if (!trimmedStudentId) {
      setError(`请输入${FIELD_LABELS[role]}`);
      return;
    }

    setLoading(true);
    setError('');
    setOfflineCandidate(null);

    const localUser = getRegisteredUserByStudentId(trimmedStudentId);
    if (localUser && localUser.role !== role) {
      setLoading(false);
      setError('身份选择不匹配，请切换对应入口');
      return;
    }

    try {
      const result = await loginUser(trimmedStudentId);
      const mergedUser = saveRegisteredUser(normalizeAuthUser(result.user as Partial<User>, localUser));
      onSubmit(mergedUser);
      return;
    } catch (remoteError) {
      if (localUser) {
        setOfflineCandidate({
          ...localUser,
          lastLoginAt: Date.now(),
          updatedAt: Date.now(),
        });
        setError('当前无法连接云端。你可以继续本机离线体验，但这次登录不会同步到其他设备。');
        return;
      }

      const message = remoteError instanceof Error ? remoteError.message : '登录失败，请重试';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-fade-in">
        <button
          onClick={onBack}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <span className="material-symbols-outlined text-xl">close</span>
        </button>

        <div className="text-center mb-6">
          <div className="text-6xl mb-4">{role === UserRole.STUDENT ? '🎓' : '👨‍🏫'}</div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent-green bg-clip-text text-transparent">
            {TITLES[role]}
          </h2>
          <p className="text-gray-600 mt-2">输入账号即可继续进入工作台</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {FIELD_LABELS[role]}
            </label>
            <input
              type="text"
              value={studentId}
              onChange={(e) => fillStudentId(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder={`请输入${FIELD_LABELS[role]}`}
              autoFocus
            />
          </div>

          {recentUsers.length > 0 && (
            <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3">
              <div className="text-xs font-medium text-slate-500 mb-2">本机最近账号</div>
              <div className="flex flex-wrap gap-2">
                {recentUsers.map((user) => (
                  <button
                    key={user.studentId}
                    type="button"
                    onClick={() => fillStudentId(user.studentId)}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 transition-colors hover:border-primary hover:text-primary"
                  >
                    {user.name} · {user.studentId}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {offlineCandidate && (
            <button
              type="button"
              onClick={() => {
                setAuthSessionMode('offline');
                onSubmit(saveRegisteredUser(offlineCandidate));
              }}
              className="w-full rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-semibold text-primary hover:bg-primary/10 transition-colors"
            >
              继续本机离线体验
            </button>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              返回
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-primary to-accent-green text-white rounded-lg hover:opacity-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? '登录中...' : '登录'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

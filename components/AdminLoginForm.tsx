import React, { useState } from 'react';
import { User } from '../types';
import { ADMIN_ACCOUNT, verifyPassword } from '../utils/auth';
import { createAdminUser } from '../utils/userFactory';
import { adminLogin as apiAdminLogin } from '../apiClient';

interface AdminLoginFormProps {
  onSuccess: (user: User) => void;
  onBack: () => void;
}

export default function AdminLoginForm({ onSuccess, onBack }: AdminLoginFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 验证用户名
      if (username !== ADMIN_ACCOUNT.username) {
        setError('用户名不正确');
        setLoading(false);
        return;
      }

      // 验证密码
      const isValid = await verifyPassword(password, ADMIN_ACCOUNT.passwordHash);
      if (!isValid) {
        setError('密码不正确');
        setLoading(false);
        return;
      }

      // 创建管理员用户（前端）
      const adminUser = createAdminUser(username, ADMIN_ACCOUNT.passwordHash);

      // 同时调后端获取 JWT token（用于后续 API 调用）
      try {
        await apiAdminLogin(username, password);
      } catch {
        // 后端登录失败不阻塞，管理员功能仍可用（部分功能可能受限）
        console.warn('后端管理员登录失败，部分功能可能受限');
      }

      onSuccess(adminUser);
    } catch (err) {
      setError('登录失败，请重试');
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
          <div className="text-6xl mb-4">🔐</div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
            管理员登录
          </h2>
          <p className="text-gray-600 mt-2">请输入管理员凭据</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 用户名 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              用户名
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="请输入用户名"
              required
            />
          </div>

          {/* 密码 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              密码
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="请输入密码"
              required
            />
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* 按钮 */}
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
              className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg hover:from-orange-700 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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

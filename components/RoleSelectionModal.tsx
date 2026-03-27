import React from 'react';

export type AuthSelection =
  | 'student-login'
  | 'student-register'
  | 'teacher-login'
  | 'teacher-register'
  | 'admin-login';

interface RoleSelectionModalProps {
  onSelectRole: (selection: AuthSelection) => void;
  onClose?: () => void;
}

export default function RoleSelectionModal({ onSelectRole, onClose }: RoleSelectionModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-8 animate-fade-in">
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        )}
        <h2 className="text-3xl font-bold text-center mb-2 bg-gradient-to-r from-primary to-accent-green bg-clip-text text-transparent">
          欢迎来到 AikeIDE
        </h2>
        <p className="text-center text-gray-600 mb-8">请选择你的身份与进入方式</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-lg mx-auto">
          <div className="group relative overflow-hidden rounded-xl border-2 border-gray-200 hover:border-blue-500 transition-all duration-300 p-8 text-center hover:shadow-xl hover:scale-[1.02]">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-cyan-50 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="text-6xl mb-4">🎓</div>
              <h3 className="text-2xl font-bold mb-2 text-gray-800">我是学生</h3>
              <p className="text-gray-600 text-sm">
                学习编程课程，完成项目作业，提升技能
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => onSelectRole('student-login')}
                  className="flex-1 rounded-full border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-600 transition-colors hover:bg-blue-50"
                >
                  登录
                </button>
                <button
                  type="button"
                  onClick={() => onSelectRole('student-register')}
                  className="flex-1 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-100 transition-transform hover:scale-[1.02]"
                >
                  注册
                </button>
              </div>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-xl border-2 border-gray-200 hover:border-emerald-500 transition-all duration-300 p-8 text-center hover:shadow-xl hover:scale-[1.02]">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-pink-50 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="text-6xl mb-4">👨‍🏫</div>
              <h3 className="text-2xl font-bold mb-2 text-gray-800">我是教师</h3>
              <p className="text-gray-600 text-sm">
                创建和管理课程，指导学生学习，分享知识
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => onSelectRole('teacher-login')}
                  className="flex-1 rounded-full border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-600 transition-colors hover:bg-emerald-50"
                >
                  登录
                </button>
                <button
                  type="button"
                  onClick={() => onSelectRole('teacher-register')}
                  className="flex-1 rounded-full bg-gradient-to-r from-primary to-accent-green px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-emerald-100 transition-transform hover:scale-[1.02]"
                >
                  注册
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 管理员入口 - 小文字链接 */}
        <div className="mt-6 text-center">
          <button
            onClick={() => onSelectRole('admin-login')}
            className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            系统管理员登录
          </button>
        </div>
      </div>
    </div>
  );
}

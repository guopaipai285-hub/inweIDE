import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LogoutConfirmModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  userName?: string;
}

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
  userName
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 背景遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center"
          >
            {/* 弹窗内容 */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full mx-4 overflow-hidden"
            >
              {/* 顶部装饰 */}
              <div className="h-2 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500"></div>

              {/* 内容区域 */}
              <div className="p-8">
                {/* 图标 */}
                <div className="flex justify-center mb-6">
                  <div className="relative">
                    <div className="size-20 rounded-full bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center">
                      <span className="material-symbols-outlined text-5xl text-red-500">
                        logout
                      </span>
                    </div>
                    <div className="absolute -top-1 -right-1 size-6 rounded-full bg-orange-500 flex items-center justify-center">
                      <span className="material-symbols-outlined text-sm text-white">
                        priority_high
                      </span>
                    </div>
                  </div>
                </div>

                {/* 标题 */}
                <h2 className="text-2xl font-black text-gray-900 text-center mb-3">
                  确定要退出登录吗？
                </h2>

                {/* 描述 */}
                <p className="text-gray-600 text-center text-sm mb-8">
                  {userName && (
                    <>
                      <span className="font-bold text-gray-900">{userName}</span>
                      <span className="mx-1">·</span>
                    </>
                  )}
                  退出后需要重新登录才能访问你的数据
                </p>

                {/* 按钮组 */}
                <div className="flex gap-3">
                  <button
                    onClick={onCancel}
                    className="flex-1 px-6 py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-bold hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-95"
                  >
                    取消
                  </button>
                  <button
                    onClick={onConfirm}
                    className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold hover:shadow-lg hover:shadow-red-500/30 transition-all active:scale-95 hover:from-red-600 hover:to-orange-600"
                  >
                    确定退出
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

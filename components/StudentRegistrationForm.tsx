import React, { useState } from 'react';
import { registerUser } from '../apiClient';
import { createStudentUser } from '../utils/userFactory';
import { User, UserRole } from '../types';
import { normalizeAuthUser, saveRegisteredUser } from '../utils/authUsers';

interface StudentRegistrationFormProps {
  onSubmit: (user: User) => void;
  onBack: () => void;
}

const AVATARS = [
  { url: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Zoe', name: '女1' },
  { url: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Mia', name: '女2' },
  { url: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Luna', name: '女3' },
  { url: 'https://api.dicebear.com/9.x/big-smile/svg?seed=Amy', name: '女4' },
  { url: 'https://api.dicebear.com/9.x/lorelei/svg?seed=Sakura', name: '女5' },
  { url: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Nina', name: '女6' },
  { url: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Leo', name: '男1' },
  { url: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Max', name: '男2' },
  { url: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Ryu', name: '男3' },
  { url: 'https://api.dicebear.com/9.x/big-smile/svg?seed=Tom', name: '男4' },
  { url: 'https://api.dicebear.com/9.x/lorelei/svg?seed=Hiro', name: '男5' },
  { url: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Kai', name: '男6' },
];

const GRADES = ['2020级', '2021级', '2022级', '2023级', '2024级', '2025级', '2026级'];

export default function StudentRegistrationForm({ onSubmit, onBack }: StudentRegistrationFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    gender: '男' as '男' | '女' | '其他',
    age: 18,
    avatar: AVATARS[6].url,
    grade: '2024级',
    major: '',
    class: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    // 验证
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = '请输入姓名';
    if (!formData.studentId.trim()) newErrors.studentId = '请输入学号';
    if (formData.age < 6 || formData.age > 22) newErrors.age = '年龄应在 6-22 岁之间';
    if (!formData.major.trim()) newErrors.major = '请输入专业';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const localUser = createStudentUser(formData);
    setIsSubmitting(true);

    try {
      const result = await registerUser({
        name: formData.name,
        studentId: formData.studentId,
        gender: formData.gender,
        age: formData.age,
        avatar: formData.avatar,
        role: UserRole.STUDENT,
      });
      const mergedUser = saveRegisteredUser(normalizeAuthUser(result.user as Partial<User>, localUser));
      onSubmit(mergedUser);
      return;
    } catch (error) {
      const message = error instanceof Error ? error.message : '注册失败，请重试';
      if (message.includes('已被注册')) {
        setSubmitError('这个学号已经注册过了，请直接登录');
        setIsSubmitting(false);
        return;
      }
    }

    const fallbackUser = saveRegisteredUser(localUser);
    onSubmit(fallbackUser);
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 overflow-y-auto">
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8 my-8">
        <button
          onClick={onBack}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <span className="material-symbols-outlined text-xl">close</span>
        </button>
        <div className="mb-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent-green bg-clip-text text-transparent">
            学生注册
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 姓名 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              姓名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="请输入你的姓名"
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>

          {/* 学号 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              学号 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.studentId}
              onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="请输入学号"
            />
            {errors.studentId && <p className="text-red-500 text-sm mt-1">{errors.studentId}</p>}
          </div>

          {/* 性别和年龄 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                性别 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="男">男</option>
                <option value="女">女</option>
                <option value="其他">其他</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                年龄 <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 18 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="6"
                max="22"
              />
              {errors.age && <p className="text-red-500 text-sm mt-1">{errors.age}</p>}
            </div>
          </div>

          {/* 年级 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              年级 <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.grade}
              onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {GRADES.map(grade => (
                <option key={grade} value={grade}>{grade}</option>
              ))}
            </select>
          </div>

          {/* 专业 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              专业 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.major}
              onChange={(e) => setFormData({ ...formData, major: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="例如：计算机科学与技术"
            />
            {errors.major && <p className="text-red-500 text-sm mt-1">{errors.major}</p>}
          </div>

          {/* 班级（可选） */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              班级
            </label>
            <input
              type="text"
              value={formData.class}
              onChange={(e) => setFormData({ ...formData, class: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="例如：1班（可选）"
            />
          </div>

          {/* 头像选择 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              选择头像
            </label>
            <div className="flex flex-wrap gap-3">
              {AVATARS.map(avatar => (
                <button
                  key={avatar.url}
                  type="button"
                  onClick={() => setFormData({ ...formData, avatar: avatar.url })}
                  className={`w-16 h-16 rounded-full overflow-hidden transition-all ${
                    formData.avatar === avatar.url
                      ? 'ring-3 ring-primary scale-110 shadow-lg'
                      : 'hover:scale-105 hover:shadow-md ring-1 ring-gray-200'
                  }`}
                >
                  <img src={avatar.url} alt={avatar.name} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* 提交按钮 */}
          {submitError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {submitError}
            </div>
          )}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 rounded-lg font-medium hover:shadow-lg transition-all hover:scale-105 disabled:opacity-60 disabled:hover:scale-100"
            disabled={isSubmitting}
          >
            {isSubmitting ? '注册中...' : '完成注册'}
          </button>
        </form>
      </div>
    </div>
  );
}

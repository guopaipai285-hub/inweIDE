import React, { useState } from 'react';
import { registerUser } from '../apiClient';
import { createTeacherUser } from '../utils/userFactory';
import { User, UserRole } from '../types';
import { AVATAR_PRESETS, getAvatarUrl } from '../utils/avatars';
import { normalizeAuthUser, saveRegisteredUser } from '../utils/authUsers';
import { setAuthSessionMode } from '../utils/authSession';

interface TeacherRegistrationFormProps {
  onSubmit: (user: User) => void;
  onBack: () => void;
}

const AVATARS = AVATAR_PRESETS;

const TITLES = ['讲师', '副教授', '教授', '助教', '其他'];

const SPECIALTIES = [
  '设计',
  '艺术与美术',
  '数学',
  '语文',
  '英语',
  '科学',
  '信息科技',
  '劳动技术',
  '音乐',
  '体育',
  '心理健康',
  '班主任工作',
  '机器人',
  '创客教育',
  '项目式学习',
  '跨学科融合',
  '课程研发',
  '社会实践'
];

export default function TeacherRegistrationForm({ onSubmit, onBack }: TeacherRegistrationFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    studentId: `T-${Date.now().toString(36).toUpperCase()}`,
    gender: '男' as '男' | '女' | '其他',
    age: 35,
    avatar: getAvatarUrl({ gender: '男', role: UserRole.TEACHER, seed: 'teacher-default' }),
    title: '讲师',
    department: '',
    bio: '',
    specialties: [] as string[]
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [offlineCandidate, setOfflineCandidate] = useState<User | null>(null);

  const toggleSpecialty = (specialty: string) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.includes(specialty)
        ? prev.specialties.filter(s => s !== specialty)
        : [...prev.specialties, specialty]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setOfflineCandidate(null);

    // 验证
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = '请输入姓名';
    if (!formData.studentId.trim()) newErrors.studentId = '请输入登录账号';
    if (formData.age < 22 || formData.age > 70) newErrors.age = '年龄应在 22-70 岁之间';
    if (!formData.department.trim()) newErrors.department = '请输入工作单位';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const localUser = createTeacherUser({
      ...formData,
      studentId: formData.studentId.trim(),
    });
    setIsSubmitting(true);

    try {
      const result = await registerUser({
        name: formData.name,
        studentId: formData.studentId.trim(),
        gender: formData.gender,
        age: formData.age,
        avatar: formData.avatar,
        role: UserRole.TEACHER,
        teacherProfile: {
          title: formData.title,
          department: formData.department.trim(),
          schoolName: formData.department.trim(),
          bio: formData.bio.trim(),
          specialties: formData.specialties,
        },
      });
      const mergedUser = saveRegisteredUser(normalizeAuthUser(result.user as Partial<User>, localUser));
      onSubmit(mergedUser);
      return;
    } catch (error) {
      const message = error instanceof Error ? error.message : '注册失败，请重试';
      if (message.includes('已被注册')) {
        setSubmitError('这个账号已经注册过了，请直接登录');
        setIsSubmitting(false);
        return;
      }

      setSubmitError('当前无法连接云端。你可以继续本机离线体验，但教师账号和班级数据只会保存在这台设备。');
      setOfflineCandidate(localUser);
      setIsSubmitting(false);
      return;
    }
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
            教师注册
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
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="请输入你的姓名"
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              登录账号 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.studentId}
              onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="请输入教师账号 / 工号"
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
                onChange={(e) => {
                  const gender = e.target.value as '男' | '女' | '其他';
                  setFormData({
                    ...formData,
                    gender,
                    avatar: getAvatarUrl({ gender, role: UserRole.TEACHER, seed: `${formData.name || 'teacher'}-${formData.department || 'new'}` }),
                  });
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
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
                onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 35 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                min="22"
                max="70"
              />
              {errors.age && <p className="text-red-500 text-sm mt-1">{errors.age}</p>}
            </div>
          </div>

          {/* 职称 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              职称 <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              {TITLES.map(title => (
                <option key={title} value={title}>{title}</option>
              ))}
            </select>
          </div>

          {/* 工作单位 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              工作单位 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="例如：XX学校、XX培训机构"
            />
            {errors.department && <p className="text-red-500 text-sm mt-1">{errors.department}</p>}
          </div>

          {/* 专业领域（可选） */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              擅长领域（可多选）
            </label>
            <div className="flex flex-wrap gap-2">
              {SPECIALTIES.map(specialty => (
                <button
                  key={specialty}
                  type="button"
                  onClick={() => toggleSpecialty(specialty)}
                  className={`px-3 py-1 rounded-full text-sm transition-all ${
                    formData.specialties.includes(specialty)
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {specialty}
                </button>
              ))}
            </div>
          </div>

          {/* 个人简介（可选） */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              个人简介
            </label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="简单介绍一下你的教学经验和研究方向（可选）"
              rows={3}
            />
          </div>

          {/* 头像选择 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              选择头像
            </label>
            <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
              {AVATARS.map(avatar => (
                <button
                  key={avatar.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, avatar: avatar.url })}
                  className={`group flex items-center justify-center rounded-[20px] border bg-white/90 p-1.5 transition-all ${
                    formData.avatar === avatar.url
                      ? 'border-primary/40 bg-cyan-50 shadow-lg shadow-cyan-100'
                      : 'border-slate-200 hover:-translate-y-0.5 hover:border-cyan-200 hover:bg-white hover:shadow-md'
                  }`}
                >
                  <img src={avatar.url} alt={avatar.name} className="aspect-[5/6] w-full max-w-[72px] rounded-[16px] object-cover shadow-sm" />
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
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-primary to-accent-green text-white py-3 rounded-lg font-medium hover:shadow-lg transition-all hover:scale-105 disabled:opacity-60 disabled:hover:scale-100"
            disabled={isSubmitting}
          >
            {isSubmitting ? '注册中...' : '完成注册'}
          </button>
        </form>
      </div>
    </div>
  );
}

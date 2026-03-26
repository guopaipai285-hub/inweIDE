import React, { useState } from 'react';
import { registerUser } from '../apiClient';
import { createStudentUser } from '../utils/userFactory';
import { User, UserRole } from '../types';
import { AVATAR_PRESETS, getAvatarUrl } from '../utils/avatars';
import { normalizeAuthUser, saveRegisteredUser } from '../utils/authUsers';
import { findManagedStudentAccount, generateFreeStudentId } from '../utils/classAccountRegistry';
import { setAuthSessionMode } from '../utils/authSession';

interface StudentRegistrationFormProps {
  onSubmit: (user: User) => void;
  onBack: () => void;
}

const AVATARS = AVATAR_PRESETS;

const GRADES = ['2020级', '2021级', '2022级', '2023级', '2024级', '2025级', '2026级'];

export default function StudentRegistrationForm({ onSubmit, onBack }: StudentRegistrationFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    gender: '男' as '男' | '女' | '其他',
    age: 18,
    avatar: getAvatarUrl({ gender: '男', role: UserRole.STUDENT, seed: 'student-default' }),
    grade: '2024级',
    schoolName: '',
    major: '',
    class: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitHint, setSubmitHint] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [offlineCandidate, setOfflineCandidate] = useState<User | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitHint('');
    setOfflineCandidate(null);

    // 验证
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = '请输入姓名';
    if (formData.age < 6 || formData.age > 22) newErrors.age = '年龄应在 6-22 岁之间';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const trimmedName = formData.name.trim();
    const trimmedStudentId = formData.studentId.trim();
    const managedMatch = trimmedStudentId ? findManagedStudentAccount(trimmedName, trimmedStudentId) : null;
    const resolvedStudentId = managedMatch ? managedMatch.account.studentId : generateFreeStudentId();
    const resolvedSchoolName = managedMatch?.classItem.schoolName?.trim() || formData.schoolName.trim();
    const resolvedGrade = managedMatch?.classItem.grade?.trim() || formData.grade;
    const resolvedClassName = managedMatch?.classItem.name?.trim() || formData.class.trim();

    if (trimmedStudentId && !managedMatch) {
      setSubmitHint('未匹配到班级账号，本次将按自由注册生成系统登录ID，并且不会进入班级管理。');
    }

    const localUser = createStudentUser({
      ...formData,
      name: trimmedName,
      studentId: managedMatch ? resolvedStudentId : resolvedStudentId,
      schoolName: resolvedSchoolName,
      grade: resolvedGrade,
      class: resolvedClassName,
      major: formData.major.trim(),
    });
    setIsSubmitting(true);

    try {
      const result = await registerUser({
        name: trimmedName,
        studentId: resolvedStudentId,
        gender: formData.gender,
        age: formData.age,
        avatar: formData.avatar,
        role: UserRole.STUDENT,
        studentProfile: {
          grade: resolvedGrade,
          major: formData.major.trim(),
          class: resolvedClassName,
          schoolName: resolvedSchoolName,
        },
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

      setSubmitError('当前无法连接云端。你可以继续本机离线体验，但账号信息只会保存在这台设备。');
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
              登录ID
            </label>
            <input
              type="text"
              value={formData.studentId}
              onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="老师发放的登录ID；自由注册可留空"
            />
            {errors.studentId && <p className="text-red-500 text-sm mt-1">{errors.studentId}</p>}
            <p className="mt-1 text-xs text-slate-500">如果填写了老师发放的“姓名 + 登录ID”，系统会自动匹配到对应班级。</p>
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
                    avatar: getAvatarUrl({ gender, role: UserRole.STUDENT, seed: `${formData.name || 'student'}-${formData.studentId || 'new'}` }),
                  });
                }}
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              学校 / 机构
            </label>
            <input
              type="text"
              value={formData.schoolName}
              onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="自由注册可填写；班级匹配成功会自动补全"
            />
            {errors.schoolName && <p className="text-red-500 text-sm mt-1">{errors.schoolName}</p>}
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

          {submitHint && !submitError && (
            <div className="rounded-lg border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm text-cyan-800">
              {submitHint}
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

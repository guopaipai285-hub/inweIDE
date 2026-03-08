import React, { useMemo, useState } from 'react';
import { User } from '../types';

const DEFAULT_AVATARS = [
  'https://api.dicebear.com/9.x/bottts/svg?seed=FutureIDE',
  'https://api.dicebear.com/9.x/bottts/svg?seed=Hexapod',
  'https://api.dicebear.com/9.x/bottts/svg?seed=Engineer',
];

export const RegistrationModal: React.FC<{
  onSubmit: (user: User) => void;
}> = ({ onSubmit }) => {
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [gender, setGender] = useState<User['gender']>('男');
  const [age, setAge] = useState('13');
  const [picked, setPicked] = useState(0);

  const ageNum = Number(age);
  const canSubmit =
    name.trim().length >= 1 &&
    studentId.trim().length >= 3 &&
    Number.isFinite(ageNum) &&
    ageNum >= 6 &&
    ageNum <= 22;

  const user = useMemo<User>(
    () => ({
      name: name.trim() || '同学',
      studentId: studentId.trim() || 'STU-0000',
      gender,
      age: Number.isFinite(ageNum) ? ageNum : 13,
      level: 1,
      role: '学员',
      avatar: DEFAULT_AVATARS[picked] ?? DEFAULT_AVATARS[0],
      points: 0,
      projectsCompleted: 0,
    }),
    [name, studentId, gender, ageNum, picked],
  );

  return (
    <div className="fixed inset-0 z-[1000] bg-black/60 flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <div className="text-xs font-black text-slate-500">第一次使用</div>
          <div className="text-2xl font-black text-slate-900 mt-1">欢迎来到 FutureIDE</div>
          <div className="text-sm text-slate-600 mt-2">
            请填写姓名、学员编号、性别、年龄，我们会把学习进度保存在本地，下次打开可继续。
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <div className="text-sm font-black text-slate-900 mb-2">你的名字</div>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：小明"
              className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <div className="text-sm font-black text-slate-900 mb-2">学员编号</div>
              <input
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="例如：STU-2026-018"
                className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div>
              <div className="text-sm font-black text-slate-900 mb-2">年龄</div>
              <input
                type="number"
                min={6}
                max={22}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="例如：13"
                className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>

          <div>
            <div className="text-sm font-black text-slate-900 mb-2">性别</div>
            <div className="flex gap-2">
              {(['男', '女', '其他'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`rounded-xl border px-4 py-2 text-sm font-bold transition-colors ${
                    gender === g ? 'border-primary bg-primary/5 text-primary' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-sm font-black text-slate-900 mb-2">选择头像（可选）</div>
            <div className="flex gap-3">
              {DEFAULT_AVATARS.map((a, idx) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setPicked(idx)}
                  className={`rounded-2xl border p-2 transition-colors ${
                    picked === idx ? 'border-primary bg-primary/5' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <img src={a} alt="avatar" className="w-16 h-16" />
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
            <div className="text-sm font-black text-slate-900">初始等级</div>
            <div className="text-sm text-slate-700 mt-1">
              你将从 <span className="font-black">Lv.1</span> 开始。
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={!canSubmit}
            onClick={() => onSubmit(user)}
            className={`rounded-xl px-5 py-3 text-sm font-black text-white ${
              canSubmit ? 'bg-primary hover:bg-primary-dark' : 'bg-slate-300 cursor-not-allowed'
            }`}
          >
            开始学习
          </button>
        </div>
      </div>
    </div>
  );
};

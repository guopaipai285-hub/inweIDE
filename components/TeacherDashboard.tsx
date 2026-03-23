import React, { useEffect, useMemo, useState } from 'react';
import { AikeGradientTitle } from './AikeGradientTitle';
import { fetchTeacherDashboard, updateTeacherDashboard } from '../apiClient';
import { TeacherAccountRequest, TeacherDashboardData, TeacherManagedClass, User, UserRole } from '../types';
import { readJson, writeJson } from '../storage';
import { getRegisteredUsersByRole } from '../utils/authUsers';

type ViewState = import('../types').ViewState;

const SOLO_LABELS = ['前结构', '单点结构', '多点结构', '关联结构', '拓展抽象'] as const;

const createClassDraft = (user: User) => ({
  name: `${user.teacherProfile?.department || 'Aike'}新班`,
  grade: '七年级',
  focus: '六足机器人',
  capacity: '30',
  accountPrefix: `AIKE-${user.name.slice(0, 2).toUpperCase() || 'TC'}`,
  schedule: '周三 16:30-18:00',
});

function clampPercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function getTeacherDashboardStorageKey(userId: string) {
  return `futureide_teacher_dashboard_v1_${userId}`;
}

function buildLocalDashboard(user: User, classes: TeacherManagedClass[], accountRequests: TeacherAccountRequest[]): TeacherDashboardData {
  const managedClassNames = new Set(classes.map((item) => item.name));
  const students = getRegisteredUsersByRole(UserRole.STUDENT)
    .filter((item) => {
      const className = item.studentProfile?.class?.trim() || '';
      return managedClassNames.has(className);
    })
    .map((item, index) => {
      const lessonProgress = clampPercent(18 + index * 11);
      const ideProgress = clampPercent(12 + index * 9);
      const overallProgress = clampPercent(lessonProgress * 0.65 + ideProgress * 0.35);
      const soloLevel = Math.max(0, Math.min(4, Math.round(overallProgress / 25)));
      return {
        id: item.id,
        name: item.name,
        studentId: item.studentId,
        className: item.studentProfile?.class || '未分班',
        grade: item.studentProfile?.grade || '未设置',
        projectTitle: classes.find((classItem) => classItem.name === item.studentProfile?.class)?.focus || '未绑定课程',
        lessonProgress,
        ideProgress,
        overallProgress,
        ideStageLabel: ideProgress >= 76 ? '模拟运行' : ideProgress >= 52 ? '工程核心' : ideProgress >= 28 ? '外观造型' : '头脑风暴',
        soloLevel,
        lastActiveLabel: '本机账号',
        isActiveToday: true,
        status: overallProgress >= 76 ? '稳定推进' : overallProgress >= 45 ? '需关注' : '重点跟进',
      };
    });

  const dashboardClasses = classes.map((classItem) => {
    const classStudents = students.filter((student) => student.className === classItem.name);
    const studentCount = classStudents.length;
    return {
      ...classItem,
      studentCount,
      avgLessonProgress: clampPercent(classStudents.reduce((sum, student) => sum + student.lessonProgress, 0) / Math.max(1, studentCount)),
      avgIdeProgress: clampPercent(classStudents.reduce((sum, student) => sum + student.ideProgress, 0) / Math.max(1, studentCount)),
      avgOverallProgress: clampPercent(classStudents.reduce((sum, student) => sum + student.overallProgress, 0) / Math.max(1, studentCount)),
      activeStudents: classStudents.filter((student) => student.isActiveToday).length,
      alerts: classStudents.filter((student) => student.status !== '稳定推进').length,
      pendingAccounts: Math.max(0, classItem.capacity - studentCount),
    };
  });

  return {
    classes: dashboardClasses,
    students,
    accountRequests,
    summary: {
      classCount: dashboardClasses.length,
      studentCount: students.length,
      activeToday: students.filter((student) => student.isActiveToday).length,
      avgProgress: clampPercent(dashboardClasses.reduce((sum, item) => sum + item.avgOverallProgress, 0) / Math.max(1, dashboardClasses.length)),
      pendingAccounts: dashboardClasses.reduce((sum, item) => sum + item.pendingAccounts, 0),
      focusStudents: students.filter((student) => student.status !== '稳定推进').length,
    },
    generatedAt: new Date().toISOString(),
  };
}

export const TeacherDashboard: React.FC<{
  user: User;
  setView?: (view: ViewState) => void;
}> = ({ user, setView }) => {
  const storageKey = getTeacherDashboardStorageKey(user.id);
  const initialStored = readJson<{ classes: TeacherManagedClass[]; accountRequests: TeacherAccountRequest[] }>(storageKey, {
    classes: user.teacherProfile?.management?.classes || [],
    accountRequests: user.teacherProfile?.management?.accountRequests || [],
  });

  const [dashboard, setDashboard] = useState<TeacherDashboardData>(() =>
    buildLocalDashboard(user, initialStored.classes, initialStored.accountRequests)
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState(() => createClassDraft(user));
  const [selectedClassId, setSelectedClassId] = useState('');
  const [expandedSections, setExpandedSections] = useState({
    classes: true,
    accounts: false,
    students: true,
    focus: false,
    solo: false,
  });

  const persistLocal = (classes: TeacherManagedClass[], accountRequests: TeacherAccountRequest[]) => {
    writeJson(storageKey, { classes, accountRequests });
    setDashboard(buildLocalDashboard(user, classes, accountRequests));
  };

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const remoteDashboard = await fetchTeacherDashboard();
        if (!cancelled) {
          setDashboard(remoteDashboard);
          writeJson(storageKey, {
            classes: remoteDashboard.classes.map((item) => ({
              id: item.id,
              name: item.name,
              grade: item.grade,
              focus: item.focus,
              capacity: item.capacity,
              accountPrefix: item.accountPrefix,
              schedule: item.schedule,
            })),
            accountRequests: remoteDashboard.accountRequests,
          });
          setSelectedClassId((prev) => prev || remoteDashboard.classes[0]?.id || '');
        }
      } catch {
        if (!cancelled) {
          setSelectedClassId((prev) => prev || initialStored.classes[0]?.id || '');
          setNotice('当前使用本地班级数据，后台恢复后会自动切回账号绑定模式。');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [storageKey, user]);

  const classOptions = useMemo(
    () => dashboard.classes.map((item) => ({ id: item.id, name: item.name, pendingAccounts: item.pendingAccounts, accountPrefix: item.accountPrefix })),
    [dashboard.classes]
  );

  const filteredStudents = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return dashboard.students;
    return dashboard.students.filter((student) =>
      [student.name, student.studentId, student.className, student.projectTitle].join(' ').toLowerCase().includes(keyword)
    );
  }, [dashboard.students, search]);

  const focusStudents = useMemo(
    () => [...dashboard.students].filter((student) => student.status !== '稳定推进').sort((a, b) => a.overallProgress - b.overallProgress).slice(0, 5),
    [dashboard.students]
  );

  const selectedClass = dashboard.classes.find((item) => item.id === selectedClassId) || dashboard.classes[0] || null;
  const averageSolo = dashboard.students.length
    ? Math.max(0, Math.min(4, Math.round(dashboard.students.reduce((sum, item) => sum + item.soloLevel, 0) / dashboard.students.length)))
    : 0;

  const syncManagement = async (classes: TeacherManagedClass[], accountRequests: TeacherAccountRequest[], successMessage: string) => {
    setSaving(true);
    try {
      const nextDashboard = await updateTeacherDashboard({ classes, accountRequests });
      setDashboard(nextDashboard);
      writeJson(storageKey, { classes, accountRequests });
      setNotice(successMessage);
      setSelectedClassId((prev) => prev || nextDashboard.classes[0]?.id || '');
    } catch {
      persistLocal(classes, accountRequests);
      setNotice(`${successMessage} 当前先保存在本机，后台连通后可继续同步。`);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateClass = async () => {
    const name = draft.name.trim();
    if (!name) {
      setNotice('请先填写班级名称。');
      return;
    }
    const nextClass: TeacherManagedClass = {
      id: `class-${Date.now()}`,
      name,
      grade: draft.grade.trim() || '未设置',
      focus: draft.focus.trim() || '未设置课程',
      capacity: Math.max(0, Number(draft.capacity || 0)),
      accountPrefix: draft.accountPrefix.trim() || `AIKE-${Date.now().toString(36).slice(-4).toUpperCase()}`,
      schedule: draft.schedule.trim() || '待安排',
    };
    const classes = [
      ...dashboard.classes.map((item) => ({
        id: item.id,
        name: item.name,
        grade: item.grade,
        focus: item.focus,
        capacity: item.capacity,
        accountPrefix: item.accountPrefix,
        schedule: item.schedule,
      })),
      nextClass,
    ];
    await syncManagement(classes, dashboard.accountRequests, '班级已加入教师账号的管理清单。');
    setDraft(createClassDraft(user));
    setSelectedClassId(nextClass.id);
  };

  const handleCreateAccountRequest = async () => {
    const targetClass = selectedClass;
    if (!targetClass) {
      setNotice('请先创建班级，再提交账号申请。');
      return;
    }
    const request: TeacherAccountRequest = {
      id: `request-${Date.now()}`,
      classId: targetClass.id,
      className: targetClass.name,
      quantity: Math.max(1, targetClass.pendingAccounts || targetClass.capacity || 1),
      accountPrefix: targetClass.accountPrefix,
      defaultPassword: 'Aike@2026',
      status: '已提交',
      requestedAt: Date.now(),
    };
    const classes = dashboard.classes.map((item) => ({
      id: item.id,
      name: item.name,
      grade: item.grade,
      focus: item.focus,
      capacity: item.capacity,
      accountPrefix: item.accountPrefix,
      schedule: item.schedule,
    }));
    await syncManagement(classes, [request, ...dashboard.accountRequests], '账号申请记录已绑定到教师账号。');
  };

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth h-full">
      <header className="mb-8 flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <AikeGradientTitle title="班级管理仪表盘" />
          <p className="mt-3 text-sm text-slate-600">
            以教师账号为中心统一管理班级、学生账号申请和学习进度，不再分散在重复面板里。
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600">
          {loading ? '正在连接后台账号数据...' : '已进入教师账号绑定模式'}
        </div>
      </header>

      {notice ? (
        <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          {notice}
        </div>
      ) : null}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-5 mb-6">
        {[
          { label: '班级数', value: dashboard.summary.classCount, hint: '管理中的教学班' },
          { label: '学生账号', value: dashboard.summary.studentCount, hint: '已绑定学生' },
          { label: '今日活跃', value: dashboard.summary.activeToday, hint: '最近 12 小时' },
          { label: '平均进度', value: `${dashboard.summary.avgProgress}%`, hint: '课程 + IDE' },
          { label: '待补账号', value: dashboard.summary.pendingAccounts, hint: '仍需申请' },
        ].map((item) => (
          <div key={item.label} className="rounded-[28px] border border-slate-100 bg-white p-5 shadow-soft">
            <div className="text-xs font-black tracking-[0.18em] text-slate-400 uppercase">{item.label}</div>
            <div className="mt-3 text-3xl font-black text-slate-900">{item.value}</div>
            <div className="mt-1 text-sm text-slate-500">{item.hint}</div>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 pb-10">
        <section className="xl:col-span-7 rounded-[32px] border border-slate-100 bg-white p-6 shadow-soft">
          <button
            type="button"
            onClick={() => toggleSection('classes')}
            className="flex w-full items-start justify-between gap-4 text-left"
          >
            <div>
              <h3 className="text-lg font-black text-slate-900">班级管理</h3>
              <p className="mt-1 text-sm text-slate-500">一个班级对应一套账号申请和进度追踪，不再重复展示相同信息。</p>
            </div>
            <div className="flex items-center gap-3">
              {saving ? <div className="text-xs font-black text-primary">同步中...</div> : null}
              <span className={`material-symbols-outlined text-slate-400 transition-transform ${expandedSections.classes ? 'rotate-180' : ''}`}>
                expand_more
              </span>
            </div>
          </button>

          {expandedSections.classes ? (
            <>
              <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
                {[
                  { key: 'name', label: '班级名称', placeholder: '请输入班级名称' },
                  { key: 'grade', label: '年级', placeholder: '例如 七年级' },
                  { key: 'focus', label: '主课程', placeholder: '例如 六足机器人' },
                  { key: 'capacity', label: '计划人数', placeholder: '30' },
                  { key: 'accountPrefix', label: '账号前缀', placeholder: 'AIKE-7A' },
                  { key: 'schedule', label: '上课时间', placeholder: '周三 16:30-18:00' },
                ].map((field) => (
                  <label key={field.key} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600">
                    {field.label}
                    <input
                      value={draft[field.key as keyof typeof draft]}
                      onChange={(event) => setDraft((prev) => ({ ...prev, [field.key]: event.target.value }))}
                      placeholder={field.placeholder}
                      className="mt-2 w-full bg-transparent text-sm font-bold text-slate-900 outline-none"
                    />
                  </label>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleCreateClass}
                  className="rounded-2xl bg-primary px-5 py-3 text-sm font-black text-white shadow-lg shadow-primary/20 hover:bg-primary-dark transition-colors"
                >
                  保存到教师账号
                </button>
                {setView ? (
                  <button
                    type="button"
                    onClick={() => setView('course_creator')}
                    className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-700 hover:border-primary/30 hover:text-primary transition-colors"
                  >
                    打开 Aike 教研中心
                  </button>
                ) : null}
              </div>

              <div className="mt-6 space-y-3">
                {dashboard.classes.length === 0 ? (
                  <div className="rounded-[28px] border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-sm text-slate-500">
                    还没有绑定班级。先创建一个班级，后续学生账号和学习进度就会按这个班级归档。
                  </div>
                ) : (
                  dashboard.classes.map((classItem) => (
                    <button
                      key={classItem.id}
                      type="button"
                      onClick={() => setSelectedClassId(classItem.id)}
                      className={`w-full rounded-[28px] border p-5 text-left transition-all ${
                        selectedClassId === classItem.id
                          ? 'border-primary bg-primary/5 shadow-[0_16px_40px_rgba(0,184,212,0.08)]'
                          : 'border-slate-200 bg-white hover:border-primary/30'
                      }`}
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                          <div className="text-lg font-black text-slate-900">{classItem.name}</div>
                          <div className="mt-1 text-sm text-slate-500">{classItem.grade} · {classItem.focus} · {classItem.schedule}</div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600">
                            学生 {classItem.studentCount}/{classItem.capacity}
                          </span>
                          <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-black text-cyan-700">
                            均进度 {classItem.avgOverallProgress}%
                          </span>
                          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700">
                            待补账号 {classItem.pendingAccounts}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </>
          ) : null}
        </section>

        <section className="xl:col-span-5 rounded-[32px] border border-slate-100 bg-white p-6 shadow-soft">
          <button
            type="button"
            onClick={() => toggleSection('accounts')}
            className="flex w-full items-start justify-between gap-4 text-left"
          >
            <div>
              <h3 className="text-lg font-black text-slate-900">账号管理体制</h3>
              <p className="mt-1 text-sm text-slate-500">班级信息、账号申请记录都跟教师账号一起保存，退出后仍能继续管理。</p>
            </div>
            <span className={`material-symbols-outlined text-slate-400 transition-transform ${expandedSections.accounts ? 'rotate-180' : ''}`}>
              expand_more
            </span>
          </button>

          {expandedSections.accounts ? (
            <>
              <div className="mt-5 rounded-[28px] bg-slate-50 p-4">
                <div className="text-xs font-black tracking-[0.18em] text-slate-400 uppercase">当前目标班级</div>
                <div className="mt-2 text-lg font-black text-slate-900">{selectedClass?.name || '未选择班级'}</div>
                <div className="mt-1 text-sm text-slate-500">
                  {selectedClass ? `${selectedClass.accountPrefix} · 待申请 ${selectedClass.pendingAccounts} 个账号` : '先从左侧选择或创建班级'}
                </div>
                <button
                  type="button"
                  onClick={handleCreateAccountRequest}
                  className="mt-4 w-full rounded-2xl bg-primary px-4 py-3 text-sm font-black text-white shadow-lg shadow-primary/20 hover:bg-primary-dark transition-colors"
                >
                  提交账号申请
                </button>
              </div>

              <div className="mt-5 space-y-3">
                {dashboard.accountRequests.length === 0 ? (
                  <div className="rounded-[28px] border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-sm text-slate-500">
                    还没有账号申请记录。选定班级后提交一次，后台就会把这条记录和教师账号绑定。
                  </div>
                ) : (
                  dashboard.accountRequests.slice(0, 4).map((request) => (
                    <div key={request.id} className="rounded-[28px] border border-slate-200 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-black text-slate-900">{request.className}</div>
                          <div className="mt-1 text-xs font-semibold text-slate-500">
                            {request.accountPrefix} · {request.quantity} 个账号
                          </div>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-black ${
                          request.status === '已开通' ? 'bg-emerald-50 text-emerald-700' : 'bg-cyan-50 text-cyan-700'
                        }`}>
                          {request.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-5 rounded-[28px] border border-dashed border-primary/30 bg-primary/5 p-4 text-sm leading-6 text-slate-600">
                管理流程：老师建班 -&gt; 提交账号申请 -&gt; 学生按学号/账号登录 -&gt; 后台把学习进度自动归到对应班级。
              </div>
            </>
          ) : null}
        </section>

        <section className="xl:col-span-8 rounded-[32px] border border-slate-100 bg-white p-6 shadow-soft">
          <button
            type="button"
            onClick={() => toggleSection('students')}
            className="flex w-full items-start justify-between gap-4 text-left"
          >
            <div>
              <h3 className="text-lg font-black text-slate-900">学生学习进度</h3>
              <p className="mt-1 text-sm text-slate-500">直接看后台账号对应的真实学生，不再重复展示同一份统计。</p>
            </div>
            <span className={`material-symbols-outlined text-slate-400 transition-transform ${expandedSections.students ? 'rotate-180' : ''}`}>
              expand_more
            </span>
          </button>

          {expandedSections.students ? (
            <>
              <div className="mt-5 flex justify-end">
                <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
                  <span className="material-symbols-outlined text-[18px]">search</span>
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="搜索学生 / 学号 / 班级 / 项目"
                    className="w-64 max-w-full bg-transparent text-sm font-semibold text-slate-900 outline-none"
                  />
                </label>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="min-w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                      <th className="px-3 py-3">学生</th>
                      <th className="px-3 py-3">班级</th>
                      <th className="px-3 py-3">课程</th>
                      <th className="px-3 py-3">课程进度</th>
                      <th className="px-3 py-3">IDE</th>
                      <th className="px-3 py-3">状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((student) => (
                      <tr key={student.id} className="border-b border-slate-100 last:border-0">
                        <td className="px-3 py-4">
                          <div className="font-black text-slate-900">{student.name}</div>
                          <div className="mt-1 text-xs font-semibold text-slate-500">{student.studentId}</div>
                        </td>
                        <td className="px-3 py-4 text-sm font-semibold text-slate-700">{student.className}</td>
                        <td className="px-3 py-4 text-sm font-semibold text-slate-700">{student.projectTitle}</td>
                        <td className="px-3 py-4">
                          <div className="text-sm font-black text-slate-900">{student.lessonProgress}%</div>
                          <div className="mt-2 h-2 w-24 rounded-full bg-slate-100">
                            <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-500" style={{ width: `${student.lessonProgress}%` }} />
                          </div>
                        </td>
                        <td className="px-3 py-4">
                          <div className="text-sm font-black text-slate-900">{student.ideStageLabel}</div>
                          <div className="mt-1 text-xs font-semibold text-slate-500">{student.ideProgress}%</div>
                        </td>
                        <td className="px-3 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-black ${
                            student.status === '稳定推进'
                              ? 'bg-emerald-50 text-emerald-700'
                              : student.status === '需关注'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700'
                          }`}>
                            {student.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredStudents.length === 0 ? (
                  <div className="py-10 text-center text-sm font-semibold text-slate-500">
                    当前还没有匹配到学生账号。
                  </div>
                ) : null}
              </div>
            </>
          ) : null}
        </section>

        <section className="xl:col-span-4 space-y-6">
          <div className="rounded-[32px] border border-slate-100 bg-white p-6 shadow-soft">
            <button
              type="button"
              onClick={() => toggleSection('focus')}
              className="flex w-full items-start justify-between gap-4 text-left"
            >
              <div>
                <h3 className="text-lg font-black text-slate-900">重点关注</h3>
                <p className="mt-1 text-sm text-slate-500">只保留真正需要老师马上处理的学生。</p>
              </div>
              <span className={`material-symbols-outlined text-slate-400 transition-transform ${expandedSections.focus ? 'rotate-180' : ''}`}>
                expand_more
              </span>
            </button>
            {expandedSections.focus ? (
              <div className="mt-5 space-y-3">
                {focusStudents.length === 0 ? (
                  <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">当前没有需要重点跟进的学生。</div>
                ) : (
                  focusStudents.map((student) => (
                    <div key={student.id} className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-black text-slate-900">{student.name}</div>
                          <div className="mt-1 text-xs font-semibold text-slate-500">{student.className}</div>
                        </div>
                        <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-black text-rose-700">{student.status}</span>
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-2xl bg-slate-50 p-3">
                          <div className="text-xs font-black text-slate-400">课程</div>
                          <div className="mt-1 font-black text-slate-900">{student.lessonProgress}%</div>
                        </div>
                        <div className="rounded-2xl bg-slate-50 p-3">
                          <div className="text-xs font-black text-slate-400">IDE</div>
                          <div className="mt-1 font-black text-slate-900">{student.ideProgress}%</div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : null}
          </div>

          <div className="rounded-[32px] border border-slate-100 bg-white p-6 shadow-soft">
            <button
              type="button"
              onClick={() => toggleSection('solo')}
              className="flex w-full items-center justify-between gap-3 text-left"
            >
              <div>
                <h3 className="text-lg font-black text-slate-900">SOLO 理论</h3>
                <p className="mt-1 text-sm text-slate-500">保留老师端理论入口，但只显示最关键的班级层级结果。</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-primary/10 px-3 py-2 text-xs font-black text-primary">
                  均值：{SOLO_LABELS[averageSolo]}
                </div>
                <span className={`material-symbols-outlined text-slate-400 transition-transform ${expandedSections.solo ? 'rotate-180' : ''}`}>
                  expand_more
                </span>
              </div>
            </button>
            {expandedSections.solo ? (
              <>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open_solo_theory'))}
                  className="mt-5 w-full rounded-2xl bg-primary px-5 py-3 text-sm font-black text-white shadow-lg shadow-primary/20 hover:bg-primary-dark transition-colors"
                >
                  SOLO分类理论
                </button>
                <div className="mt-4 rounded-[28px] border border-dashed border-primary/30 bg-primary/5 p-4 text-sm leading-6 text-slate-600">
                  建议把课堂提问重点放在“因果解释”和“迁移应用”上，帮助学生从多点结构继续走向关联结构。
                </div>
              </>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { AikeGradientTitle } from './AikeGradientTitle';
import { fetchTeacherDashboard, updateTeacherDashboard } from '../apiClient';
import { TeacherAccountRequest, TeacherDashboardClass, TeacherDashboardData, TeacherManagedClass, User, UserRole } from '../types';
import { readJson, writeJson } from '../storage';
import { getRegisteredUserByStudentId, getRegisteredUsers, getRegisteredUsersByRole } from '../utils/authUsers';
import { buildGradeCode, createStudentAccountsForClass, normalizeClassCode, parseStudentNamesInput } from '../utils/classAccountRegistry';

type ViewState = import('../types').ViewState;

const SOLO_LABELS = ['前结构', '单点结构', '多点结构', '关联结构', '拓展抽象'] as const;

const createClassDraft = (_user: User) => ({
  name: '',
  grade: '',
  focus: '',
  schoolName: '',
  accountPrefix: '',
  capacity: '',
  schedule: '',
});

function getTeacherDashboardStorageKey(userId: string) {
  return `futureide_teacher_dashboard_v1_${userId}`;
}

function formatGradeLabel(value: string) {
  const code = buildGradeCode(value);
  if (code === '00') return '未设置';
  return `${Number(code)}年级`;
}

function toManagedClass(item: Partial<TeacherManagedClass> | Partial<TeacherDashboardClass>): TeacherManagedClass {
  return {
    id: String(item.id || `class-${Date.now()}`),
    name: String(item.name || '').trim(),
    grade: String(item.grade || '未设置'),
    focus: String(item.focus || '未设置课程'),
    capacity: Math.max(0, Number(item.capacity || 0)),
    accountPrefix: String(item.accountPrefix || '').trim(),
    schedule: String(item.schedule || '待安排'),
    createdAt: Number(item.createdAt || Date.now()),
    schoolName: String(item.schoolName || '').trim(),
    studentAccounts: Array.isArray(item.studentAccounts) ? item.studentAccounts : [],
  };
}

function buildLocalDashboard(_user: User, classes: TeacherManagedClass[], accountRequests: TeacherAccountRequest[]): TeacherDashboardData {
  const managedClassNames = new Set(classes.map((item) => item.name));
  const accountOnlyStudents = getRegisteredUsersByRole(UserRole.STUDENT)
    .filter((item) => {
      const className = item.studentProfile?.class?.trim() || '';
      return managedClassNames.has(className);
    });

  const dashboardClasses = classes.map((classItem) => {
    const managedClass = toManagedClass(classItem);
    const roster = managedClass.studentAccounts ?? [];
    const activatedCount = roster.filter((student) => student.status === 'activated').length;
    const registeredCount = accountOnlyStudents.filter((student) => student.studentProfile?.class === managedClass.name).length;
    const studentCount = Math.max(roster.length, registeredCount);

    return {
      ...managedClass,
      studentCount,
      avgLessonProgress: 0,
      avgIdeProgress: 0,
      avgOverallProgress: 0,
      activeStudents: 0,
      alerts: 0,
      pendingAccounts: Math.max(0, managedClass.capacity - roster.length),
      activatedCount,
    };
  });

  const localStudents = accountOnlyStudents.map((student) => ({
    id: student.id,
    name: student.name,
    studentId: student.studentId,
    className: student.studentProfile?.class || '未分班',
    grade: student.studentProfile?.grade || '未设置',
    projectTitle: '待进入课程',
    lessonProgress: 0,
    ideProgress: 0,
    overallProgress: 0,
    ideStageLabel: '待开始',
    soloLevel: 1,
    lastActiveLabel: '刚刚注册',
    isActiveToday: false,
    status: '稳定推进' as const,
  }));

  return {
    classes: dashboardClasses,
    students: localStudents,
    accountRequests,
    summary: {
      classCount: dashboardClasses.length,
      studentCount: dashboardClasses.reduce((sum, item) => sum + item.studentCount, 0),
      activeToday: 0,
      avgProgress: 0,
      pendingAccounts: dashboardClasses.reduce((sum, item) => sum + item.pendingAccounts, 0),
      focusStudents: 0,
    },
    generatedAt: new Date().toISOString(),
  };
}

export const TeacherDashboard: React.FC<{
  user: User;
  setView?: (view: ViewState) => void;
}> = ({ user, setView: _setView }) => {
  const storageKey = getTeacherDashboardStorageKey(user.id);
  const initialStored = readJson<{ classes: TeacherManagedClass[]; accountRequests: TeacherAccountRequest[] }>(storageKey, {
    classes: user.teacherProfile?.management?.classes || [],
    accountRequests: user.teacherProfile?.management?.accountRequests || [],
  });

  const [dashboard, setDashboard] = useState<TeacherDashboardData>(() =>
    buildLocalDashboard(user, initialStored.classes, initialStored.accountRequests)
  );
  const [, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [classFormNotice, setClassFormNotice] = useState('');
  const [dataMode, setDataMode] = useState<'remote' | 'local-structure'>('local-structure');
  const [search, setSearch] = useState('');
  const [rosterInput, setRosterInput] = useState('');
  const [rosterPage, setRosterPage] = useState(1);
  const [draft, setDraft] = useState(() => createClassDraft(user));
  const [selectedClassId, setSelectedClassId] = useState('');
  const [expandedSections, setExpandedSections] = useState({
    classes: false,
    accounts: initialStored.classes.length > 0,
    rosterInput: false,
    rosterList: false,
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
          setDataMode('remote');
          writeJson(storageKey, {
            classes: remoteDashboard.classes.map((item) => toManagedClass(item)),
            accountRequests: remoteDashboard.accountRequests,
          });
          setSelectedClassId((prev) => prev || remoteDashboard.classes[0]?.id || '');
        }
      } catch {
        if (!cancelled) {
          setDataMode('local-structure');
          setSelectedClassId((prev) => prev || initialStored.classes[0]?.id || '');
          setNotice('当前先按本机保存的班级与账号册工作。后台连通后，班级进度数据会自动补齐。');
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
  }, [storageKey, user.id]);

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
  const selectedRoster = useMemo(
    () => [...(selectedClass?.studentAccounts ?? [])].sort((a, b) => a.serialNumber - b.serialNumber),
    [selectedClass]
  );
  const rosterTotalPages = Math.max(1, Math.ceil(selectedRoster.length / 5));
  const pagedRoster = useMemo(() => {
    const start = (rosterPage - 1) * 5;
    return selectedRoster.slice(start, start + 5);
  }, [rosterPage, selectedRoster]);
  const selectedStudents = useMemo(
    () => dashboard.students.filter((student) => student.className === (selectedClass?.name || '')),
    [dashboard.students, selectedClass]
  );

  const averageSolo = dashboard.students.length
    ? Math.max(0, Math.min(4, Math.round(dashboard.students.reduce((sum, item) => sum + item.soloLevel, 0) / dashboard.students.length)))
    : 0;

  const managementSummary = useMemo(() => {
    const totalCapacity = dashboard.classes.reduce((sum, item) => sum + item.capacity, 0);
    const totalRoster = dashboard.classes.reduce((sum, item) => sum + (item.studentAccounts?.length || 0), 0);
    const activated = dashboard.classes.reduce((sum, item) => sum + (item.activatedCount || 0), 0);
    return {
      totalCapacity,
      totalRoster,
      activated,
      pendingActivation: Math.max(0, totalRoster - activated),
    };
  }, [dashboard.classes]);

  const syncManagement = async (classes: TeacherManagedClass[], accountRequests: TeacherAccountRequest[], successMessage: string) => {
    setSaving(true);
    try {
      const nextDashboard = await updateTeacherDashboard({ classes, accountRequests });
      setDashboard(nextDashboard);
      writeJson(storageKey, {
        classes: nextDashboard.classes.map((item) => toManagedClass(item)),
        accountRequests,
      });
      setNotice(successMessage);
      setSelectedClassId((prev) =>
        nextDashboard.classes.some((item) => item.id === prev) ? prev : nextDashboard.classes[0]?.id || ''
      );
    } catch {
      persistLocal(classes, accountRequests);
      setNotice(`${successMessage} 当前先保存在本机，后台恢复后会继续同步。`);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateClass = async () => {
    const name = draft.name.trim();
    const classCode = normalizeClassCode(draft.accountPrefix);
    const gradeCode = buildGradeCode(draft.grade);
    setClassFormNotice('');
    if (!name) {
      setClassFormNotice('请先填写班级名称。');
      setNotice('请先填写班级名称。');
      return;
    }
    if (!classCode) {
      setClassFormNotice('请填写班级代号，只能使用英文字母或数字。');
      setNotice('请填写班级代号，只能使用英文字母或数字。');
      return;
    }
    if (gradeCode === '00') {
      setClassFormNotice('请填写年级，例如 7、07 或 七年级。');
      setNotice('请填写年级数字，例如 7 或 07。');
      return;
    }

    const nextClass: TeacherManagedClass = {
      id: `class-${Date.now()}`,
      name,
      grade: gradeCode,
      focus: draft.focus.trim() || '未设置课程',
      capacity: Math.max(0, Number(draft.capacity || 0)),
      accountPrefix: classCode,
      schedule: draft.schedule.trim() || '待安排',
      createdAt: Date.now(),
      schoolName: draft.schoolName.trim(),
      studentAccounts: [],
    };

    const classes = [...dashboard.classes.map((item) => toManagedClass(item)), nextClass];
    await syncManagement(classes, dashboard.accountRequests, '班级已保存，现在可以继续批量录入学生姓名。');
    setDraft(createClassDraft(user));
    setSelectedClassId(nextClass.id);
    setRosterPage(1);
    setClassFormNotice('');
  };

  const handleGenerateAccounts = async () => {
    if (!selectedClass) {
      setNotice('请先创建或选择一个班级。');
      return;
    }

    const parsedNames = parseStudentNamesInput(rosterInput);
    if (parsedNames.length === 0) {
      setNotice('请先输入学生姓名，再生成登录ID。');
      return;
    }

    const existingNames = new Set((selectedClass.studentAccounts ?? []).map((item) => item.name.trim()));
    const seen = new Set<string>();
    const uniqueNames = parsedNames.filter((name) => {
      if (existingNames.has(name)) return false;
      if (seen.has(name)) return false;
      seen.add(name);
      return true;
    });

    if (uniqueNames.length === 0) {
      setNotice('这些姓名已经在当前班级账号册里了，无需重复生成。');
      return;
    }

    const nextAccounts = [
      ...(selectedClass.studentAccounts ?? []),
      ...createStudentAccountsForClass(toManagedClass(selectedClass), uniqueNames),
    ];

    const classes = dashboard.classes.map((item) =>
      item.id === selectedClass.id
        ? toManagedClass({ ...item, studentAccounts: nextAccounts })
        : toManagedClass(item)
    );

    await syncManagement(classes, dashboard.accountRequests, `已为 ${selectedClass.name} 新增 ${uniqueNames.length} 个登录ID。`);
    setRosterInput('');
    setRosterPage(1);
  };

  const handleExportRoster = () => {
    if (!selectedClass || selectedRoster.length === 0) {
      setNotice('当前班级还没有账号册，暂时无法导出。');
      return;
    }

    const rows = selectedRoster.map((account) => `
      <tr>
        <td>${String(account.serialNumber).padStart(3, '0')}</td>
        <td>${account.name}</td>
        <td>${account.studentId}</td>
        <td>${selectedClass.accountPrefix || ''}</td>
        <td>${formatGradeLabel(selectedClass.grade)}</td>
        <td>${selectedClass.name}</td>
        <td>${account.status === 'activated' ? '已激活' : '待学生注册'}</td>
      </tr>
    `).join('');

    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
        <head>
          <meta charset="UTF-8" />
        </head>
        <body>
          <table>
            <tr><th>序号</th><th>学生姓名</th><th>登录ID</th><th>班级代号</th><th>年级</th><th>班级名称</th><th>状态</th></tr>
            ${rows}
          </table>
        </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedClass.name}-班级账号册.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDeleteClass = async (classId: string) => {
    const targetClass = dashboard.classes.find((item) => item.id === classId);
    if (!targetClass) return;

    const confirmed = window.confirm(`确定删除班级“${targetClass.name}”吗？这个班级下的账号册也会一起移除。`);
    if (!confirmed) return;

    const classes = dashboard.classes
      .filter((item) => item.id !== classId)
      .map((item) => toManagedClass(item));
    const accountRequests = dashboard.accountRequests.filter((item) => item.classId !== classId);

    await syncManagement(classes, accountRequests, `已删除班级“${targetClass.name}”。`);
    if (selectedClassId === classId) {
      setSelectedClassId(classes[0]?.id || '');
    }
  };

  const handleDeleteRosterStudent = async (accountId: string) => {
    if (!selectedClass) return;
    const targetAccount = selectedRoster.find((item) => item.id === accountId);
    if (!targetAccount) return;

    const confirmed = window.confirm(`确定删除学生“${targetAccount.name}”的账号记录吗？`);
    if (!confirmed) return;

    const nextAccounts = (selectedClass.studentAccounts ?? []).filter((item) => item.id !== accountId);
    const classes = dashboard.classes.map((item) =>
      item.id === selectedClass.id
        ? toManagedClass({ ...item, studentAccounts: nextAccounts })
        : toManagedClass(item)
    );

    const localRegistered = getRegisteredUserByStudentId(targetAccount.studentId);
    if (localRegistered) {
      const users = getRegisteredUsers();
      users[targetAccount.studentId] = {
        ...localRegistered,
        studentProfile: {
          grade: localRegistered.studentProfile?.grade ?? '',
          major: localRegistered.studentProfile?.major ?? '',
          ...localRegistered.studentProfile,
          class: '',
        },
      };
      writeJson('futureide_registered_users_v1', users);
    }

    await syncManagement(classes, dashboard.accountRequests, `已删除学生“${targetAccount.name}”的账号记录。`);
  };

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  useEffect(() => {
    setRosterPage(1);
  }, [selectedClassId]);

  useEffect(() => {
    if (rosterPage > rosterTotalPages) {
      setRosterPage(rosterTotalPages);
    }
  }, [rosterPage, rosterTotalPages]);

  useEffect(() => {
    setExpandedSections((prev) => ({
      ...prev,
      accounts: dashboard.classes.length > 0,
    }));
  }, [dashboard.classes.length]);

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth h-full">
      <header className="mb-8 flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <AikeGradientTitle title="班级管理仪表盘" />
        </div>
      </header>

      {notice ? (
        <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          {notice}
        </div>
      ) : null}

      <section className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-5">
        {[
          { label: '班级数', value: dashboard.summary.classCount, hint: '老师当前管理的班级' },
          { label: '计划名额', value: managementSummary.totalCapacity, hint: '所有班级计划总人数' },
          { label: '已生成ID', value: managementSummary.totalRoster, hint: '已完成配号的学生' },
          { label: '已激活', value: managementSummary.activated, hint: '学生已用姓名 + 登录ID 注册' },
          { label: '待激活', value: managementSummary.pendingActivation, hint: '已发放但尚未注册' },
        ].map((item) => (
          <div key={item.label} className="rounded-[28px] border border-slate-100 bg-white p-5 shadow-soft">
            <div className="flex items-baseline gap-2 whitespace-nowrap">
              <div className="text-xs font-black tracking-[0.18em] text-slate-400 uppercase">{item.label}</div>
              <div className="text-3xl font-black text-slate-900">{item.value}</div>
            </div>
            <div className="mt-1 text-sm text-slate-500">{item.hint}</div>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 pb-10">
        <section className="xl:col-span-5 rounded-[32px] border border-slate-100 bg-white p-5 shadow-soft">
          <button
            type="button"
            onClick={() => toggleSection('classes')}
            className="flex w-full items-start justify-between gap-4 text-left"
          >
            <div>
              <h3 className="text-lg font-black text-slate-900">班级设置</h3>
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
              <div className="mt-4 grid grid-cols-1 gap-2.5">
                {[
                  { key: 'name', label: '班级名称', placeholder: '' },
                  { key: 'accountPrefix', label: '班级代号', placeholder: '' },
                  { key: 'grade', label: '年级', placeholder: '' },
                  { key: 'focus', label: '主课程', placeholder: '' },
                  { key: 'schoolName', label: '学校 / 机构', placeholder: '' },
                  { key: 'capacity', label: '计划人数', placeholder: '' },
                  { key: 'schedule', label: '上课时间', placeholder: '' },
                ].map((field) => (
                  <label key={field.key} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600">
                    {field.label}
                    <input
                      value={draft[field.key as keyof typeof draft]}
                      onChange={(event) => {
                        if (classFormNotice) {
                          setClassFormNotice('');
                        }
                        setDraft((prev) => ({
                          ...prev,
                          [field.key]: field.key === 'accountPrefix' ? normalizeClassCode(event.target.value) : event.target.value,
                        }));
                      }}
                      placeholder={field.placeholder}
                      className="mt-1.5 w-full bg-transparent text-sm font-bold text-slate-900 outline-none"
                    />
                  </label>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleCreateClass}
                  className="rounded-2xl bg-primary px-5 py-2.5 text-sm font-black text-white shadow-lg shadow-primary/20 transition-colors hover:bg-primary-dark"
                >
                  保存班级
                </button>
              </div>

              {classFormNotice ? (
                <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
                  {classFormNotice}
                </div>
              ) : null}
            </>
          ) : null}

          <div className="mt-4 space-y-2.5">
            {dashboard.classes.length > 0
              ? dashboard.classes.map((classItem) => (
                <div
                  key={classItem.id}
                  className={`w-full rounded-[24px] border px-4 py-3.5 text-left transition-all ${
                    selectedClassId === classItem.id
                      ? 'border-primary bg-primary/5 shadow-[0_16px_40px_rgba(0,184,212,0.08)]'
                      : 'border-slate-200 bg-white hover:border-primary/30'
                  }`}
                >
                  <div className="flex flex-col gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedClassId(classItem.id)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="text-base font-black text-slate-900">{classItem.name}</div>
                          <div className="mt-1 text-sm text-slate-500">
                            {formatGradeLabel(classItem.grade)} · {classItem.focus} · {classItem.schedule}
                          </div>
                          {classItem.schoolName ? (
                            <div className="mt-1 text-xs font-semibold text-slate-400">{classItem.schoolName}</div>
                          ) : null}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteClass(classItem.id)}
                          className="shrink-0 rounded-full border border-rose-200 px-3 py-1 text-xs font-black text-rose-600 transition hover:bg-rose-50"
                        >
                          删除
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-black text-slate-600">
                        名额 {classItem.capacity}
                      </span>
                      <span className="rounded-full bg-cyan-50 px-2.5 py-1 text-[11px] font-black text-cyan-700">
                        已配号 {classItem.studentAccounts?.length || 0}
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-black text-emerald-700">
                        已激活 {classItem.activatedCount || 0}
                      </span>
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-black text-amber-700">
                        待激活 {Math.max(0, (classItem.studentAccounts?.length || 0) - (classItem.activatedCount || 0))}
                      </span>
                    </div>
                  </div>
                </div>
              ))
              : null}
          </div>
        </section>

        <section className="xl:col-span-7 rounded-[32px] border border-slate-100 bg-white p-5 shadow-soft">
          <button
            type="button"
            onClick={() => toggleSection('accounts')}
            className="flex w-full items-start justify-between gap-4 text-left"
          >
            <div>
              <h3 className="text-lg font-black text-slate-900">班级账号册</h3>
            </div>
            <span className={`material-symbols-outlined text-slate-400 transition-transform ${expandedSections.accounts ? 'rotate-180' : ''}`}>
              expand_more
            </span>
          </button>

          {expandedSections.accounts ? (
            <>
              <div className="mt-4 rounded-[24px] bg-slate-50 p-4">
                <div className="text-[11px] font-black tracking-[0.18em] text-slate-400 uppercase">当前班级</div>
                <div className="mt-1.5 text-lg font-black text-slate-900">{selectedClass?.name || '未选择班级'}</div>
                <div className="mt-1 text-sm text-slate-500">
                  {selectedClass
                    ? `${selectedClass.accountPrefix || '--'} · ${formatGradeLabel(selectedClass.grade)} · ${selectedClass.focus} · 计划 ${selectedClass.capacity} 人`
                    : '先从左侧创建或选择班级'}
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: '已配号', value: selectedRoster.length },
                    { label: '已激活', value: selectedClass?.activatedCount || 0 },
                    { label: '待激活', value: Math.max(0, selectedRoster.length - (selectedClass?.activatedCount || 0)) },
                  ].map((item) => (
                    <div key={item.label} className="rounded-2xl bg-white px-3 py-2.5">
                      <div className="flex items-baseline justify-center gap-2 whitespace-nowrap">
                        <div className="text-[11px] font-black tracking-[0.18em] text-slate-400 uppercase">{item.label}</div>
                        <div className="text-lg font-black text-slate-900">{item.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 rounded-[24px] border border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => toggleSection('rosterInput')}
                  className="flex w-full items-center justify-between gap-3 rounded-[24px] bg-sky-50 px-4 py-3 text-left"
                >
                  <div>
                    <div className="text-sm font-black text-orange-500">批量录入学生姓名</div>
                  </div>
                  <span className={`material-symbols-outlined text-slate-400 transition-transform ${expandedSections.rosterInput ? 'rotate-180' : ''}`}>
                    expand_more
                  </span>
                </button>

                {expandedSections.rosterInput ? (
                  <div className="border-t border-slate-100 px-4 pb-4 pt-2">
                    <textarea
                      value={rosterInput}
                      onChange={(event) => setRosterInput(event.target.value)}
                      placeholder="支持用顿号、逗号、空格或换行分隔，例如：张三、李四、王五"
                      className="h-28 w-full rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-primary/40 focus:bg-white"
                    />
                    <div className="mt-2 text-xs font-semibold leading-6 text-slate-500">
                      系统会按“班级名称 + 创建日期 + 年级 + 序号001起”自动生成登录ID。
                    </div>
                    <button
                      type="button"
                      onClick={handleGenerateAccounts}
                      className="mt-3 w-full rounded-2xl bg-primary px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-primary/20 transition-colors hover:bg-primary-dark"
                    >
                      批量生成登录ID
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="mt-4 rounded-[24px] border border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => toggleSection('rosterList')}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <div className="text-sm font-black text-slate-900">班级学生账号列表</div>
                  <span className={`material-symbols-outlined text-slate-400 transition-transform ${expandedSections.rosterList ? 'rotate-180' : ''}`}>
                    expand_more
                  </span>
                </button>

                {expandedSections.rosterList ? (
                  <div className="border-t border-slate-100 px-4 pb-4 pt-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-sm font-semibold text-slate-500">
                        {selectedClass ? `当前显示 ${Math.min(selectedRoster.length, (rosterPage - 1) * 5 + 1)}-${Math.min(selectedRoster.length, rosterPage * 5)} / ${selectedRoster.length}` : '先选择班级'}
                      </div>
                      <button
                        type="button"
                        onClick={handleExportRoster}
                        className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition-colors hover:border-primary/30 hover:text-primary"
                      >
                        下载班级账号册
                      </button>
                    </div>

                    <div className="mt-3 max-h-[620px] space-y-2.5 overflow-y-auto pr-1">
                      {selectedClass ? (
                        selectedRoster.length > 0 ? (
                          pagedRoster.map((account) => (
                            <div key={account.id} className="rounded-[22px] border border-slate-200 bg-white px-4 py-3.5">
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-black text-slate-500">
                                      {String(account.serialNumber).padStart(3, '0')}
                                    </span>
                                    <span className="text-sm font-black text-slate-900">{account.name}</span>
                                  </div>
                                  <div className="mt-1.5 text-sm font-semibold text-slate-600">{account.studentId}</div>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                  <span className={`rounded-full px-3 py-1 text-xs font-black whitespace-nowrap ${
                                    account.status === 'activated'
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : 'bg-amber-50 text-amber-700'
                                  }`}>
                                    {account.status === 'activated' ? '已激活' : '待学生注册'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteRosterStudent(account.id)}
                                    className="rounded-full border border-rose-200 px-3 py-1 text-[11px] font-black text-rose-600 transition hover:bg-rose-50"
                                  >
                                    删除
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50 px-5 py-7 text-sm text-slate-500">
                            当前班级还没有账号册。把姓名批量贴进来后，这里就会自动列出“姓名 + 登录ID”。
                          </div>
                        )
                      ) : (
                        <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50 px-5 py-7 text-sm text-slate-500">
                          先选择一个班级，再生成班级账号册。
                        </div>
                      )}
                    </div>

                    {selectedClass && selectedRoster.length > 5 ? (
                      <div className="mt-4 flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => setRosterPage((prev) => Math.max(1, prev - 1))}
                          disabled={rosterPage === 1}
                          className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          上一页
                        </button>
                        <div className="text-sm font-semibold text-slate-500">
                          第 {rosterPage} / {rosterTotalPages} 页
                        </div>
                        <button
                          type="button"
                          onClick={() => setRosterPage((prev) => Math.min(rosterTotalPages, prev + 1))}
                          disabled={rosterPage === rosterTotalPages}
                          className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          下一页
                        </button>
                      </div>
                    ) : null}
                  </div>
                ) : null}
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
              <h3 className="text-lg font-black text-slate-900">学生学习状态</h3>
              <p className="mt-1 text-sm text-slate-500">这里看已经注册成功的学生账号。后台在线时会带学习进度，不在线时也能先看到班级归属。</p>
            </div>
            <span className={`material-symbols-outlined text-slate-400 transition-transform ${expandedSections.students ? 'rotate-180' : ''}`}>
              expand_more
            </span>
          </button>

          {expandedSections.students ? (
            <>
              {dataMode !== 'remote' ? (
                <div className="mt-5 rounded-[28px] border border-dashed border-slate-200 bg-slate-50 px-5 py-4 text-sm leading-7 text-slate-500">
                  当前后台未返回完整学习进度，所以课程与 IDE 百分比会暂时显示为 0，但学生注册匹配和班级归档仍然有效。
                </div>
              ) : null}

              <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  {selectedClass
                    ? `${selectedClass.name} 当前已注册 ${selectedStudents.length} 人`
                    : '当前还没有选中班级'}
                </div>
                <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
                  <span className="material-symbols-outlined text-[18px]">search</span>
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="搜索学生 / 登录ID / 班级 / 项目"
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
                    当前还没有匹配到学生注册记录。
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
                {dataMode !== 'remote' ? (
                  <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                    重点关注名单会在后台学习数据接通后自动生成。
                  </div>
                ) : null}
                {dataMode === 'remote' && focusStudents.length === 0 ? (
                  <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">当前没有需要重点跟进的学生。</div>
                ) : null}
                {dataMode === 'remote'
                  ? focusStudents.map((student) => (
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
                  : null}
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
                {dataMode === 'remote' ? (
                  <div className="rounded-2xl bg-primary/10 px-3 py-2 text-xs font-black text-primary">
                    均值：{SOLO_LABELS[averageSolo]}
                  </div>
                ) : (
                  <div className="rounded-2xl bg-slate-100 px-3 py-2 text-xs font-black text-slate-500">
                    待同步
                  </div>
                )}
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
                  className="mt-5 w-full rounded-2xl bg-primary px-5 py-3 text-sm font-black text-white shadow-lg shadow-primary/20 transition-colors hover:bg-primary-dark"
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

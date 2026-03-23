import React, { useEffect, useState } from 'react';
import { calculateAbilityScore, fetchAbilityScore, fetchMyAbilityScores } from '../apiClient';
import { AbilityScoreCard } from './AbilityScoreCard';
import { StudentDashboardEvaluation } from '../types';

interface AbilityScoreSectionProps {
  userId: string;
  currentProjectId: string;
  projectTitle: string;
  evaluation: StudentDashboardEvaluation;
}

const gradeTheme: Record<string, string> = {
  S: 'from-[#0f766e] via-[#14b8a6] to-[#38bdf8]',
  A: 'from-[#0284c7] via-[#0ea5e9] to-[#22c55e]',
  B: 'from-[#2563eb] via-[#38bdf8] to-[#60a5fa]',
  C: 'from-[#f59e0b] via-[#fbbf24] to-[#fb7185]',
  D: 'from-[#ef4444] via-[#f97316] to-[#fb7185]',
};

export function AbilityScoreSection({
  userId,
  currentProjectId,
  projectTitle,
  evaluation,
}: AbilityScoreSectionProps) {
  const [score, setScore] = useState<any>(null);
  const [allScores, setAllScores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void loadScores();
  }, [userId, currentProjectId]);

  const loadScores = async () => {
    try {
      setLoading(true);

      try {
        await calculateAbilityScore(currentProjectId);
      } catch (err) {
        console.debug('能力评分暂未生成，使用本地评估展示', err);
      }

      try {
        const currentScore = await fetchAbilityScore(currentProjectId);
        setScore(currentScore);
      } catch (err: any) {
        if (!String(err?.message || '').includes('未找到')) {
          console.debug('获取当前评分失败', err);
        }
        setScore(null);
      }

      try {
        const scores = await fetchMyAbilityScores();
        setAllScores(scores);
      } catch (err) {
        console.debug('获取评分记录失败', err);
        setAllScores([]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className={`rounded-[28px] bg-gradient-to-br ${gradeTheme[evaluation.grade] ?? gradeTheme.B} p-[1px] shadow-soft`}>
          <div className="rounded-[27px] bg-white/95 p-6 backdrop-blur">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-[12px] font-black uppercase tracking-[0.24em] text-slate-400">Learning Review</div>
                <h3 className="mt-2 text-2xl font-black text-slate-900">真实学习评估</h3>
                <p className="mt-3 max-w-[520px] text-sm leading-7 text-slate-600">{evaluation.summary}</p>
              </div>
              <div className="min-w-[132px] rounded-[24px] bg-slate-950 px-5 py-4 text-center text-white shadow-lg">
                <div className="text-[11px] font-bold uppercase tracking-[0.28em] text-white/65">综合等级</div>
                <div className="mt-2 text-4xl font-black">{evaluation.grade}</div>
                <div className="mt-1 text-sm font-semibold text-white/80">{evaluation.score} 分</div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[11px] font-black text-slate-400">当前状态</div>
                <div className="mt-1 text-sm font-bold text-slate-900">{evaluation.status}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[11px] font-black text-slate-400">已完成课时</div>
                <div className="mt-1 text-sm font-bold text-slate-900">{evaluation.totalLessonsCompleted} 节</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[11px] font-black text-slate-400">有效提交</div>
                <div className="mt-1 text-sm font-bold text-slate-900">{evaluation.totalSubmissions} 次</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="text-[11px] font-black text-slate-400">点亮课程</div>
                <div className="mt-1 text-sm font-bold text-slate-900">{evaluation.completedProjectCount} 门</div>
              </div>
            </div>

            <div className="mt-5 rounded-3xl border border-[#c7f9f1] bg-[linear-gradient(135deg,rgba(236,253,250,0.95),rgba(239,246,255,0.95))] px-5 py-4">
              <div className="text-[11px] font-black uppercase tracking-[0.24em] text-[#0f766e]">下一步建议</div>
              <div className="mt-2 text-sm font-semibold leading-7 text-slate-700">{evaluation.nextFocus}</div>
            </div>
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-lg font-black text-slate-900">点亮依据</h4>
            <div className="text-[11px] font-bold text-slate-400">由学习提交自动更新</div>
          </div>
          <div className="mt-5 space-y-4">
            {evaluation.dimensions.map((dimension) => (
              <div key={dimension.id} className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-black text-slate-900">{dimension.label}</div>
                    <div className="mt-1 text-xs leading-6 text-slate-500">{dimension.detail}</div>
                  </div>
                  <div className="rounded-full bg-white px-3 py-1 text-xs font-black text-[#0f766e] shadow-sm">
                    L{dimension.level}
                  </div>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#14b8a6,#38bdf8)] transition-all duration-500"
                    style={{ width: `${dimension.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {score ? (
        <div className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-soft">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h4 className="text-lg font-black text-slate-900">系统量化评分</h4>
              <p className="mt-1 text-xs text-slate-500">当前项目：{projectTitle}</p>
            </div>
            {loading ? <div className="text-xs font-bold text-slate-400">同步中...</div> : null}
          </div>
          <AbilityScoreCard score={score} courseName={projectTitle} />
        </div>
      ) : (
        <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-5 py-4 text-sm text-slate-500 shadow-soft">
          系统量化评分会在课程记录同步成功后出现。当前页面已先按本地学习数据完成评估与徽章点亮。
        </div>
      )}

      {allScores.length > 0 ? (
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h4 className="text-lg font-black text-slate-900">最近评分记录</h4>
            <div className="text-xs font-bold text-slate-400">共 {allScores.length} 条</div>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {allScores.slice(0, 3).map((item) => (
              <div key={item.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${gradeTheme[item.grade] ?? gradeTheme.B} text-lg font-black text-white`}>
                    {item.grade}
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-black text-slate-900">{item.totalScore.toFixed(1)}</div>
                    <div className="text-[11px] text-slate-400">总分</div>
                  </div>
                </div>
                <div className="mt-3 text-sm font-bold text-slate-900">{item.course?.title || '课程'}</div>
                <div className="mt-1 text-xs text-slate-500">{new Date(item.calculatedAt).toLocaleDateString()}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

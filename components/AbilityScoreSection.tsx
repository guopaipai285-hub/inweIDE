// 评分系统集成组件 - 在 DashboardView 中使用
// 保留原有 SOLO 评分，增加后端能力评分

import React, { useEffect, useState } from 'react';
import { fetchAbilityScore, fetchMyAbilityScores } from '../apiClient';
import { AbilityScoreCard } from '../components/AbilityScoreCard';

interface AbilityScoreSectionProps {
  userId: string;
  currentProjectId: string;
}

export function AbilityScoreSection({ userId, currentProjectId }: AbilityScoreSectionProps) {
  const [score, setScore] = useState<any>(null);
  const [allScores, setAllScores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadScores();
  }, [userId, currentProjectId]);

  const loadScores = async () => {
    try {
      setLoading(true);
      setError(null);

      // 获取当前项目评分
      try {
        const currentScore = await fetchAbilityScore(currentProjectId);
        setScore(currentScore);
      } catch (err: any) {
        // 如果没有评分记录，不显示错误
        if (!err.message.includes('未找到')) {
          console.error('获取评分失败:', err);
        }
      }

      // 获取所有评分
      try {
        const scores = await fetchMyAbilityScores();
        setAllScores(scores);
      } catch (err) {
        console.error('获取所有评分失败:', err);
      }
    } catch (err: any) {
      setError(err.message || '加载评分失败');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <div className="text-center text-gray-500">加载评分中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <div className="text-center text-red-500">{error}</div>
      </div>
    );
  }

  // 如果没有任何评分，显示提示
  if (!score && allScores.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">能力评分</h3>
        <p className="text-gray-500 text-sm">
          完成课时或提交作业后，系统将自动生成能力评分
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 当前项目评分 */}
      {score && (
        <AbilityScoreCard
          score={score}
          courseName="当前项目"
        />
      )}

      {/* 所有评分概览 */}
      {allScores.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">我的评分记录</h3>
          <div className="space-y-2">
            {allScores.slice(0, 3).map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                    s.grade === 'S' ? 'bg-purple-500' :
                    s.grade === 'A' ? 'bg-blue-500' :
                    s.grade === 'B' ? 'bg-green-500' :
                    s.grade === 'C' ? 'bg-yellow-500' : 'bg-red-500'
                  }`}>
                    {s.grade}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800">{s.course?.title || '课程'}</div>
                    <div className="text-xs text-gray-500">
                      {new Date(s.calculatedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-800">
                    {s.totalScore.toFixed(1)}
                  </div>
                  <div className="text-xs text-gray-500">总分</div>
                </div>
              </div>
            ))}
          </div>
          {allScores.length > 3 && (
            <div className="mt-3 text-center">
              <button className="text-sm text-blue-600 hover:text-blue-700">
                查看全部 {allScores.length} 条记录
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

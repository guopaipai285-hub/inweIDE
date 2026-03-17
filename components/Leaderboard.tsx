import React, { useEffect, useState } from 'react';
import { fetchCourseRanking } from '../apiClient';

interface LeaderboardProps {
  courseId: string;
  courseName: string;
}

export function Leaderboard({ courseId, courseName }: LeaderboardProps) {
  const [rankings, setRankings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadRankings();
  }, [courseId]);

  const loadRankings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchCourseRanking(courseId, 10);
      setRankings(data);
    } catch (err: any) {
      setError(err.message || '加载排行榜失败');
    } finally {
      setLoading(false);
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'S': return 'text-purple-600 bg-purple-100';
      case 'A': return 'text-blue-600 bg-blue-100';
      case 'B': return 'text-green-600 bg-green-100';
      case 'C': return 'text-yellow-600 bg-yellow-100';
      case 'D': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <div className="text-center text-gray-500">加载中...</div>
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

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        {courseName} - 排行榜
      </h3>

      {rankings.length === 0 ? (
        <div className="text-center text-gray-500 py-8">暂无排名数据</div>
      ) : (
        <div className="space-y-3">
          {rankings.map((item, index) => (
            <div
              key={item.id}
              className={`flex items-center justify-between p-3 rounded-lg transition-all ${
                index < 3 ? 'bg-gradient-to-r from-yellow-50 to-orange-50' : 'bg-gray-50'
              }`}
            >
              {/* 排名 */}
              <div className="flex items-center space-x-3 flex-1">
                <div className="text-2xl w-12 text-center">
                  {getRankIcon(index + 1)}
                </div>

                {/* 用户信息 */}
                <div className="flex items-center space-x-3 flex-1">
                  {item.user.avatar ? (
                    <img
                      src={item.user.avatar}
                      alt={item.user.name}
                      className="w-10 h-10 rounded-full"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold">
                      {item.user.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <div className="font-semibold text-gray-800">{item.user.name}</div>
                    <div className="text-xs text-gray-500">{item.user.studentId}</div>
                  </div>
                </div>
              </div>

              {/* 分数和等级 */}
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-800">
                    {item.totalScore.toFixed(1)}
                  </div>
                  <div className="text-xs text-gray-500">总分</div>
                </div>
                <div className={`px-3 py-1 rounded-full font-bold ${getGradeColor(item.grade)}`}>
                  {item.grade}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

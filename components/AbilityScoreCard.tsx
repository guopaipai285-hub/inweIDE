import React from 'react';

interface AbilityScoreCardProps {
  score: {
    courseCompletionScore: number;
    assignmentQualityScore: number;
    ideInteractionScore: number;
    learningActivityScore: number;
    abilityGrowthScore: number;
    totalScore: number;
    grade: string;
  };
  courseName?: string;
}

export function AbilityScoreCard({ score, courseName }: AbilityScoreCardProps) {
  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'S': return 'from-purple-500 to-pink-500';
      case 'A': return 'from-blue-500 to-cyan-500';
      case 'B': return 'from-green-500 to-emerald-500';
      case 'C': return 'from-yellow-500 to-orange-500';
      case 'D': return 'from-red-500 to-rose-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const dimensions = [
    { name: '课程完成度', score: score.courseCompletionScore, weight: '25%', color: 'bg-blue-500' },
    { name: '作业质量', score: score.assignmentQualityScore, weight: '30%', color: 'bg-green-500' },
    { name: 'IDE 交互', score: score.ideInteractionScore, weight: '25%', color: 'bg-purple-500' },
    { name: '学习活跃度', score: score.learningActivityScore, weight: '15%', color: 'bg-yellow-500' },
    { name: '能力提升', score: score.abilityGrowthScore, weight: '5%', color: 'bg-pink-500' },
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      {/* 标题 */}
      {courseName && (
        <h3 className="text-lg font-semibold text-gray-800 mb-4">{courseName}</h3>
      )}

      {/* 总分和等级 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-4xl font-bold text-gray-800">
            {score.totalScore.toFixed(1)}
          </div>
          <div className="text-sm text-gray-500 mt-1">总分</div>
        </div>
        <div className={`w-20 h-20 rounded-full bg-gradient-to-br ${getGradeColor(score.grade)} flex items-center justify-center`}>
          <span className="text-3xl font-bold text-white">{score.grade}</span>
        </div>
      </div>

      {/* 维度评分 */}
      <div className="space-y-3">
        {dimensions.map((dim, index) => (
          <div key={index}>
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-gray-700">
                {dim.name} <span className="text-gray-400">({dim.weight})</span>
              </span>
              <span className="font-semibold text-gray-800">{dim.score.toFixed(1)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`${dim.color} h-2 rounded-full transition-all duration-500`}
                style={{ width: `${dim.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* 等级说明 */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>S: 优秀 (90+)</span>
          <span>A: 良好 (80-89)</span>
          <span>B: 中等 (70-79)</span>
          <span>C: 及格 (60-69)</span>
          <span>D: 不及格 (0-59)</span>
        </div>
      </div>
    </div>
  );
}

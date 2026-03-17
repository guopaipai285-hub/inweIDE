import React from 'react';

interface AbilityScoreRadarProps {
  score: {
    courseCompletionScore: number;
    assignmentQualityScore: number;
    ideInteractionScore: number;
    learningActivityScore: number;
    abilityGrowthScore: number;
  };
}

export function AbilityScoreRadar({ score }: AbilityScoreRadarProps) {
  const dimensions = [
    { name: '课程完成', value: score.courseCompletionScore, angle: 0 },
    { name: '作业质量', value: score.assignmentQualityScore, angle: 72 },
    { name: 'IDE交互', value: score.ideInteractionScore, angle: 144 },
    { name: '学习活跃', value: score.learningActivityScore, angle: 216 },
    { name: '能力提升', value: score.abilityGrowthScore, angle: 288 },
  ];

  const centerX = 150;
  const centerY = 150;
  const maxRadius = 100;

  // 计算点的坐标
  const getPoint = (angle: number, radius: number) => {
    const radian = ((angle - 90) * Math.PI) / 180;
    return {
      x: centerX + radius * Math.cos(radian),
      y: centerY + radius * Math.sin(radian),
    };
  };

  // 生成多边形路径
  const polygonPoints = dimensions
    .map(dim => {
      const radius = (dim.value / 100) * maxRadius;
      const point = getPoint(dim.angle, radius);
      return `${point.x},${point.y}`;
    })
    .join(' ');

  // 生成背景网格
  const gridLevels = [20, 40, 60, 80, 100];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">能力雷达图</h3>

      <svg width="300" height="300" viewBox="0 0 300 300" className="mx-auto">
        {/* 背景网格 */}
        {gridLevels.map((level, i) => {
          const radius = (level / 100) * maxRadius;
          const points = dimensions
            .map(dim => {
              const point = getPoint(dim.angle, radius);
              return `${point.x},${point.y}`;
            })
            .join(' ');

          return (
            <polygon
              key={i}
              points={points}
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="1"
            />
          );
        })}

        {/* 轴线 */}
        {dimensions.map((dim, i) => {
          const point = getPoint(dim.angle, maxRadius);
          return (
            <line
              key={i}
              x1={centerX}
              y1={centerY}
              x2={point.x}
              y2={point.y}
              stroke="#e5e7eb"
              strokeWidth="1"
            />
          );
        })}

        {/* 数据多边形 */}
        <polygon
          points={polygonPoints}
          fill="rgba(59, 130, 246, 0.3)"
          stroke="rgb(59, 130, 246)"
          strokeWidth="2"
        />

        {/* 数据点 */}
        {dimensions.map((dim, i) => {
          const radius = (dim.value / 100) * maxRadius;
          const point = getPoint(dim.angle, radius);
          return (
            <circle
              key={i}
              cx={point.x}
              cy={point.y}
              r="4"
              fill="rgb(59, 130, 246)"
            />
          );
        })}

        {/* 标签 */}
        {dimensions.map((dim, i) => {
          const labelRadius = maxRadius + 30;
          const point = getPoint(dim.angle, labelRadius);
          return (
            <text
              key={i}
              x={point.x}
              y={point.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="text-xs fill-gray-700 font-medium"
            >
              {dim.name}
            </text>
          );
        })}
      </svg>

      {/* 图例 */}
      <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-gray-600">
        {dimensions.map((dim, i) => (
          <div key={i} className="flex items-center justify-between">
            <span>{dim.name}</span>
            <span className="font-semibold text-blue-600">{dim.value.toFixed(1)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

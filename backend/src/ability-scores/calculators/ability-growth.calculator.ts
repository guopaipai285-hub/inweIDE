import { Injectable } from '@nestjs/common';

/**
 * 能力提升计算器
 * 权重: 5%
 * 计算公式: 完成项目数 * 0.5 + 难度加权 * 0.3 + 跨类别学习 * 0.2
 */
@Injectable()
export class AbilityGrowthCalculator {
  calculate(
    completedCourses: number,
    avgDifficulty: number, // 平均难度（1-5）
    categoryCount: number, // 学习的不同分类数量
  ): number {
    // 1. 完成项目数评分（50 分）
    // 每完成 1 个项目得 10 分，上限 50 分
    const projectScore = Math.min(completedCourses * 10, 50);

    // 2. 难度加权评分（30 分）
    // 难度越高，分数越高
    const difficultyScore = (avgDifficulty / 5) * 30;

    // 3. 跨类别学习评分（20 分）
    // 学习的分类越多，说明知识面越广
    // 每个分类 5 分，上限 20 分
    const categoryScore = Math.min(categoryCount * 5, 20);

    const totalScore = projectScore * 0.5 + difficultyScore * 0.3 + categoryScore * 0.2;

    return Math.min(totalScore, 100);
  }
}

import { Injectable } from '@nestjs/common';

/**
 * 学习活跃度计算器
 * 权重: 15%
 * 计算公式: 学习频率 * 0.4 + 学习时长 * 0.3 + 最近活跃度 * 0.3
 */
@Injectable()
export class LearningActivityCalculator {
  calculate(
    totalDays: number, // 学习总天数
    courseDuration: number, // 课程持续天数
    lastActiveDate: Date,
  ): number {
    // 1. 学习频率评分（40 分）
    // 学习天数 / 课程持续天数
    const frequencyRate = totalDays / courseDuration;
    const frequencyScore = Math.min(frequencyRate * 40, 40);

    // 2. 学习时长评分（30 分）
    // 假设每天学习 1 小时为标准
    // 这里简化为：学习天数越多，时长越长
    const durationScore = Math.min((totalDays / courseDuration) * 30, 30);

    // 3. 最近活跃度评分（30 分）
    // 最近 7 天内活跃：30 分
    // 最近 14 天内活跃：20 分
    // 最近 30 天内活跃：10 分
    // 超过 30 天：0 分
    const daysSinceLastActive = Math.floor(
      (Date.now() - lastActiveDate.getTime()) / (1000 * 60 * 60 * 24),
    );

    let recentActivityScore = 0;
    if (daysSinceLastActive <= 7) {
      recentActivityScore = 30;
    } else if (daysSinceLastActive <= 14) {
      recentActivityScore = 20;
    } else if (daysSinceLastActive <= 30) {
      recentActivityScore = 10;
    }

    const totalScore = frequencyScore * 0.4 + durationScore * 0.3 + recentActivityScore * 0.3;

    return Math.min(totalScore, 100);
  }
}

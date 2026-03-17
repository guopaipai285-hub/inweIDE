import { Injectable } from '@nestjs/common';

/**
 * 课程完成度计算器
 * 权重: 25%
 * 计算公式: (已完成课时数 / 总课时数) * 100
 */
@Injectable()
export class CourseCompletionCalculator {
  calculate(completedLessons: number, totalLessons: number): number {
    if (totalLessons === 0) {
      return 0;
    }

    const completionRate = completedLessons / totalLessons;
    return Math.min(completionRate * 100, 100);
  }
}

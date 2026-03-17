import { Injectable } from '@nestjs/common';

interface Submission {
  score: number | null;
  value: string;
  submittedAt: Date;
}

/**
 * 作业质量计算器
 * 权重: 30%
 * 计算公式: 提交率 * 0.5 + 内容完整度 * 0.3 + 及时性 * 0.2
 */
@Injectable()
export class AssignmentQualityCalculator {
  calculate(
    submissions: Submission[],
    totalAssignments: number,
    courseDuration: number, // 课程持续天数
  ): number {
    if (totalAssignments === 0) {
      return 0;
    }

    // 1. 提交率（50%）
    const submissionRate = submissions.length / totalAssignments;
    const submissionScore = submissionRate * 50;

    // 2. 内容完整度（30%）
    const avgContentLength = submissions.length > 0
      ? submissions.reduce((sum, s) => sum + s.value.length, 0) / submissions.length
      : 0;

    // 假设完整作业平均长度为 200 字符
    const completenessScore = Math.min(avgContentLength / 200, 1) * 30;

    // 3. 及时性（20%）
    // 计算平均提交时间（假设每个作业有 7 天完成时间）
    const avgDaysToSubmit = courseDuration / Math.max(submissions.length, 1);
    const timelinessScore = avgDaysToSubmit <= 7 ? 20 : Math.max(20 - (avgDaysToSubmit - 7) * 2, 0);

    return Math.min(submissionScore + completenessScore + timelinessScore, 100);
  }

  // 如果有教师评分，使用评分计算
  calculateWithGrades(submissions: Submission[]): number {
    const gradedSubmissions = submissions.filter(s => s.score !== null);

    if (gradedSubmissions.length === 0) {
      return this.calculate(submissions, submissions.length, 30); // 默认 30 天
    }

    const avgScore = gradedSubmissions.reduce((sum, s) => sum + (s.score || 0), 0) / gradedSubmissions.length;
    return avgScore;
  }
}

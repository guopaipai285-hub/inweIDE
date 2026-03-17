import { Injectable } from '@nestjs/common';

interface IDEStats {
  totalChats: number;
  avgMessageLength: number;
  currentStageIndex: number; // 0-3 (brainstorm, modeling, engineering, simulation)
  designGenerated: boolean;
}

/**
 * IDE 交互计算器
 * 权重: 25%
 * 计算公式: 聊天次数 * 0.4 + 消息质量 * 0.3 + 完成阶段 * 0.2 + 设计生成 * 0.1
 */
@Injectable()
export class IdeInteractionCalculator {
  calculate(stats: IDEStats): number {
    // 1. 聊天次数评分（40 分）
    // 每条消息 2 分，上限 40 分
    const chatCountScore = Math.min(stats.totalChats * 2, 40);

    // 2. 消息质量评分（30 分）
    // 根据平均消息长度评分
    let qualityScore = 0;
    if (stats.avgMessageLength > 100) {
      qualityScore = 30;
    } else if (stats.avgMessageLength > 50) {
      qualityScore = 20;
    } else if (stats.avgMessageLength > 20) {
      qualityScore = 10;
    }

    // 3. 完成阶段评分（20 分）
    // 每个阶段 5 分
    const stageScore = (stats.currentStageIndex + 1) * 5;

    // 4. 设计生成奖励（10 分）
    const designBonus = stats.designGenerated ? 10 : 0;

    const totalScore = chatCountScore * 0.4 + qualityScore * 0.3 + stageScore * 0.2 + designBonus * 0.1;

    return Math.min(totalScore, 100);
  }
}

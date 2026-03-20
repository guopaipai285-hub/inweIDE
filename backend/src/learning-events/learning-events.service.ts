import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LearningEventType } from '@prisma/client';

@Injectable()
export class LearningEventsService {
  constructor(private prisma: PrismaService) {}

  // 批量创建事件
  async batchCreate(
    userId: string,
    events: Array<{
      type: LearningEventType;
      courseId?: string;
      data?: any;
      occurredAt?: string;
    }>,
  ) {
    const records = events.map((e) => ({
      userId,
      type: e.type,
      courseId: e.courseId || null,
      data: e.data || {},
      occurredAt: e.occurredAt ? new Date(e.occurredAt) : new Date(),
    }));

    return this.prisma.learningEvent.createMany({ data: records });
  }

  // 聚合统计
  async getSummary(userId: string, courseId?: string) {
    const where: any = { userId };
    if (courseId) where.courseId = courseId;

    const events = await this.prisma.learningEvent.findMany({
      where,
      select: {
        type: true,
        occurredAt: true,
        data: true,
      },
      orderBy: { occurredAt: 'asc' },
    });

    // 按事件类型分组计数
    const countByType: Record<string, number> = {};
    events.forEach((e) => {
      countByType[e.type] = (countByType[e.type] || 0) + 1;
    });

    // 计算学习时长（基于 SESSION_START/SESSION_END 配对）
    let totalSessionMinutes = 0;
    const sessions: Date[] = [];
    events.forEach((e) => {
      if (e.type === 'SESSION_START') {
        sessions.push(e.occurredAt);
      } else if (e.type === 'SESSION_END' && sessions.length > 0) {
        const start = sessions.pop()!;
        const durationMs = e.occurredAt.getTime() - start.getTime();
        // 排除异常长的会话（超过 4 小时视为无效）
        if (durationMs > 0 && durationMs < 4 * 60 * 60 * 1000) {
          totalSessionMinutes += durationMs / (1000 * 60);
        }
      }
    });

    return {
      totalEvents: events.length,
      countByType,
      totalSessionMinutes: Math.round(totalSessionMinutes),
      firstEventAt: events[0]?.occurredAt || null,
      lastEventAt: events[events.length - 1]?.occurredAt || null,
    };
  }
}

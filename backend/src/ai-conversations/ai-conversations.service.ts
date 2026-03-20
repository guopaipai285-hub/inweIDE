import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiConversationSource } from '@prisma/client';

@Injectable()
export class AiConversationsService {
  constructor(private prisma: PrismaService) {}

  // 同步对话（upsert by sessionId）
  async syncConversation(
    userId: string,
    dto: {
      sessionId: string;
      source: AiConversationSource;
      courseId?: string;
      messages: any[];
      context?: any;
    },
  ) {
    const { sessionId, source, courseId, messages, context } = dto;

    // 计算统计字段
    const messageCount = messages.length;
    const userMessages = messages.filter((m: any) => m.role === 'user');
    const aiMessages = messages.filter(
      (m: any) => m.role === 'ai' || m.role === 'assistant',
    );
    const userMessageCount = userMessages.length;
    const aiMessageCount = aiMessages.length;
    const totalUserChars = userMessages.reduce(
      (sum: number, m: any) => sum + (m.text || m.content || '').length,
      0,
    );
    const totalAiChars = aiMessages.reduce(
      (sum: number, m: any) => sum + (m.text || m.content || '').length,
      0,
    );

    return this.prisma.aiConversation.upsert({
      where: { sessionId },
      create: {
        userId,
        sessionId,
        source,
        courseId: courseId || null,
        messages,
        context: context || null,
        messageCount,
        userMessageCount,
        aiMessageCount,
        totalUserChars,
        totalAiChars,
      },
      update: {
        messages,
        context: context || null,
        messageCount,
        userMessageCount,
        aiMessageCount,
        totalUserChars,
        totalAiChars,
      },
    });
  }

  // 查询用户对话列表
  async findByUser(
    userId: string,
    filters?: { source?: AiConversationSource; courseId?: string },
  ) {
    const where: any = { userId };
    if (filters?.source) where.source = filters.source;
    if (filters?.courseId) where.courseId = filters.courseId;

    return this.prisma.aiConversation.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        sessionId: true,
        source: true,
        courseId: true,
        messageCount: true,
        userMessageCount: true,
        aiMessageCount: true,
        totalUserChars: true,
        totalAiChars: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  // 获取对话统计（评分用）
  async getUserConversationStats(userId: string, courseId?: string) {
    const where: any = { userId };
    if (courseId) where.courseId = courseId;

    const conversations = await this.prisma.aiConversation.findMany({
      where,
      select: {
        source: true,
        messageCount: true,
        userMessageCount: true,
        aiMessageCount: true,
        totalUserChars: true,
        totalAiChars: true,
      },
    });

    const totalConversations = conversations.length;
    const totalMessages = conversations.reduce(
      (sum, c) => sum + c.messageCount,
      0,
    );
    const totalUserMessages = conversations.reduce(
      (sum, c) => sum + c.userMessageCount,
      0,
    );
    const totalAiMessages = conversations.reduce(
      (sum, c) => sum + c.aiMessageCount,
      0,
    );
    const totalUserChars = conversations.reduce(
      (sum, c) => sum + c.totalUserChars,
      0,
    );
    const avgUserMessageLength =
      totalUserMessages > 0 ? totalUserChars / totalUserMessages : 0;

    // 按来源分组统计
    const bySource: Record<string, number> = {};
    conversations.forEach((c) => {
      bySource[c.source] = (bySource[c.source] || 0) + c.messageCount;
    });

    return {
      totalConversations,
      totalMessages,
      totalUserMessages,
      totalAiMessages,
      totalUserChars,
      avgUserMessageLength,
      bySource,
    };
  }

  // 获取单个对话详情
  async findOne(sessionId: string) {
    return this.prisma.aiConversation.findUnique({
      where: { sessionId },
    });
  }
}

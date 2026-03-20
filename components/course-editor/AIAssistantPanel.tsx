import React, { useState, useRef, useEffect } from 'react';
import { CourseConfig } from '../../types/course';
import { readJson, writeJson } from '../../storage';
import * as aiConvService from '../../services/aiConversationService';

interface AIAssistantPanelProps {
  course: CourseConfig;
  selectedWeek: number;
  selectedLesson: number;
  userId: string;
  onSuggestion: (suggestion: any) => void;
}

type ChatMessage = { role: 'user' | 'assistant'; content: string };

// 生成存储键：按用户+课程关联
function getStorageKey(userId: string, courseId: string) {
  return `futureide_ai_assistant_${userId}_${courseId}`;
}

export const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({
  course,
  selectedWeek,
  selectedLesson,
  userId,
  onSuggestion
}) => {
  // 从 localStorage 加载历史对话
  const storageKey = getStorageKey(userId, course.id);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    return readJson<ChatMessage[]>(storageKey, []);
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 对话变化时防抖保存到 localStorage
  useEffect(() => {
    if (messages.length === 0) return;
    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      writeJson(storageKey, messages);
    }, 500);
    return () => clearTimeout(saveTimerRef.current);
  }, [messages, storageKey]);

  // 课程切换时重新加载对话（后端优先，localStorage 回退）
  useEffect(() => {
    const localSaved = readJson<ChatMessage[]>(storageKey, []);
    setMessages(localSaved);

    // 初始化后端会话
    aiConvService.getOrCreateSession('COURSE_EDITOR', userId, course.id, {
      courseTitle: course.title,
    });
  }, [storageKey, userId, course.id, course.title]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    // 同步用户消息到后端
    aiConvService.appendMessage('COURSE_EDITOR', userId, course.id, {
      role: 'user',
      content: input,
    });

    try {
      const response = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          context: {
            courseTitle: course.title,
            courseCategory: course.category,
            selectedWeek,
            selectedLesson,
            weekTitle: course.weeks[selectedWeek - 1]?.title || '',
            lessonTitle: course.weeks[selectedWeek - 1]?.lessons[selectedLesson - 1]?.title || '',
          }
        })
      });

      const data = await response.json();
      const finalMessages = [...newMessages, { role: 'assistant' as const, content: data.message }];
      setMessages(finalMessages);

      // 同步 AI 回复到后端
      aiConvService.appendMessage('COURSE_EDITOR', userId, course.id, {
        role: 'assistant',
        content: data.message,
      });

      if (data.suggestion) {
        onSuggestion(data.suggestion);
      }
    } catch {
      const errorMsg = '抱歉，AI 助手暂时无法响应，请稍后重试。';
      setMessages([
        ...newMessages,
        { role: 'assistant', content: errorMsg }
      ]);
      aiConvService.appendMessage('COURSE_EDITOR', userId, course.id, {
        role: 'assistant',
        content: errorMsg,
      });
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    '帮我设计这节课的教学目标',
    '为这个课时生成一个引入活动',
    '建议一些适合的课堂互动环节',
    '帮我优化课程描述',
    '生成课后作业题目',
  ];

  return (
    <div className="h-full flex flex-col">
      {/* 头部 */}
      <div className="p-4 border-b border-slate-200">
        <h3 className="font-bold text-gray-800 flex items-center gap-2">
          <span className="material-symbols-outlined text-indigo-600">smart_toy</span>
          AI 课程助手
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          当前编辑：第 {selectedWeek} 周 · 第 {selectedLesson} 课时
        </p>
      </div>

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 py-8">
            <span className="material-symbols-outlined text-4xl mb-2">chat</span>
            <p className="text-sm">开始与 AI 对话，获取课程设计建议</p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] px-3 py-2 rounded-lg text-sm whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-gray-800'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-100 px-3 py-2 rounded-lg text-sm text-gray-500 flex items-center gap-2">
              <span className="animate-pulse">AI 正在思考</span>
              <span className="animate-bounce">...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* 快捷提示 */}
      {messages.length === 0 && (
        <div className="px-4 pb-3">
          <p className="text-xs text-gray-500 mb-2">快捷提示：</p>
          <div className="space-y-1.5">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => setInput(prompt)}
                className="w-full text-left px-3 py-2 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 rounded-lg text-xs text-gray-700 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 输入框 */}
      <div className="p-4 border-t border-slate-200">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="输入消息..."
            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-1 focus:ring-indigo-400 focus:border-transparent"
            disabled={loading}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            <span className="material-symbols-outlined text-sm">send</span>
          </button>
        </div>
      </div>
    </div>
  );
};

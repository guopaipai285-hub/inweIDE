/**
 * ============================================================
 *  FutureIDE — AI 对话框组件（一键接入）
 * ============================================================
 *
 *  最简用法（一行搞定）：
 *    <AIChatBox systemPrompt="你是一个友好的编程助手" />
 *
 *  完整用法：
 *    <AIChatBox
 *      systemPrompt="你是课程设计助手"
 *      model="qwen-plus"
 *      title="AI 课程助手"
 *      placeholder="描述你想设计的课程..."
 *      welcomeMessage="你好！我可以帮你设计课程内容。"
 *      theme="light"
 *      height="500px"
 *      onResponse={(msg) => console.log('AI 回复:', msg.content)}
 *    />
 *
 * ============================================================
 */

import React, { useRef, useEffect, useState } from 'react';
import { useAIChat, ChatMessage, UseAIChatOptions } from './useAIChat';

// ==================== 组件 Props ====================

export interface AIChatBoxProps extends UseAIChatOptions {
  /** 对话框标题，显示在顶部 */
  title?: string;
  /** 输入框占位文字 */
  placeholder?: string;
  /** AI 的第一条欢迎消息 */
  welcomeMessage?: string;
  /** 主题：light（白底）或 dark（深色底） */
  theme?: 'light' | 'dark';
  /** 对话框高度，默认 '100%' */
  height?: string;
  /** 自定义 className */
  className?: string;
  /** AI 头像（文字或 emoji） */
  aiAvatar?: React.ReactNode;
  /** 用户头像（文字、emoji 或自定义节点） */
  userAvatar?: React.ReactNode;
}

// ==================== 组件本体 ====================

export const AIChatBox: React.FC<AIChatBoxProps> = ({
  title = 'AI 助手',
  placeholder = '输入你的问题...',
  welcomeMessage,
  theme = 'light',
  height = '100%',
  className = '',
  aiAvatar = '🤖',
  userAvatar = '🧑',
  // 以下透传给 useAIChat
  scene,
  context,
  systemPrompt,
  model,
  temperature,
  enableTools,
  userId,
  userRole,
  initialMessages,
  onResponse,
  onError,
}) => {
  // 如果有欢迎语，加到初始消息
  const effectiveInitial: ChatMessage[] = initialMessages ?? [];
  if (welcomeMessage && effectiveInitial.length === 0) {
    effectiveInitial.push({ role: 'assistant', content: welcomeMessage });
  }

  const { messages, send, isLoading } = useAIChat({
    scene,
    context,
    systemPrompt,
    model,
    temperature,
    enableTools,
    userId,
    userRole,
    initialMessages: effectiveInitial,
    onResponse,
    onError,
  });

  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // 新消息自动滚动到底部
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    send(input.trim());
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ---- 主题色 ----
  const isDark = theme === 'dark';
  const styles = {
    container: isDark
      ? 'bg-slate-900 border-slate-700 text-white'
      : 'bg-white border-slate-200 text-slate-800',
    aiMsg: isDark
      ? 'bg-slate-800 text-slate-200 border border-slate-700'
      : 'bg-slate-100 text-slate-800',
    userMsg: isDark
      ? 'bg-indigo-600 text-white'
      : 'bg-blue-500 text-white',
    input: isDark
      ? 'bg-slate-800 text-white border-slate-700 placeholder:text-slate-500'
      : 'bg-slate-50 text-slate-800 border-slate-200 placeholder:text-slate-400',
    sendBtn: isDark
      ? 'bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700'
      : 'bg-blue-500 hover:bg-blue-600 disabled:bg-slate-300',
    header: isDark
      ? 'border-slate-700 bg-slate-800/50'
      : 'border-slate-100 bg-slate-50/50',
    inputArea: isDark
      ? 'border-slate-700'
      : 'border-slate-100',
  };

  const renderAvatar = (avatar: React.ReactNode, role: 'user' | 'assistant') => {
    if (role === 'assistant' && React.isValidElement(avatar)) {
      return <div className="shrink-0">{avatar}</div>;
    }

    return (
      <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-sm shrink-0">
        {avatar}
      </div>
    );
  };

  return (
    <div
      className={`flex flex-col rounded-2xl border overflow-hidden ${styles.container} ${className}`}
      style={{ height }}
    >
      {/* 标题栏 */}
      <div className={`px-4 py-3 border-b ${styles.header} flex items-center gap-2 shrink-0`}>
        <span className="flex shrink-0 items-center justify-center">{aiAvatar}</span>
        <span className="font-bold text-sm">{title}</span>
      </div>

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            {/* 头像 */}
            {renderAvatar(msg.role === 'user' ? userAvatar : aiAvatar, msg.role)}
            {/* 气泡 */}
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user' ? styles.userMsg : styles.aiMsg
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {/* 加载动画 */}
        {isLoading && (
          <div className="flex items-start gap-2">
            {renderAvatar(aiAvatar, 'assistant')}
            <div className={`rounded-2xl px-4 py-2.5 ${styles.aiMsg}`}>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce opacity-60" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce opacity-60" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce opacity-60" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* 输入区 */}
      <div className={`p-3 border-t ${styles.inputArea} shrink-0`}>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder={placeholder}
            className={`flex-1 rounded-xl px-4 py-2.5 text-sm border outline-none transition-colors
              focus:ring-2 focus:ring-blue-400/30 disabled:opacity-50 ${styles.input}`}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className={`px-5 py-2.5 rounded-xl text-white text-sm font-medium transition-colors
              disabled:cursor-not-allowed ${styles.sendBtn}`}
          >
            发送
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================
 *  FutureIDE — AI 对话一键接入套件
 * ============================================================
 *
 *  导入方式：
 *    import { AIChatBox, useAIChat } from '@/lib/ai-chat-kit';
 *
 *  ▸ AIChatBox  — 即插即用的完整对话框组件
 *  ▸ useAIChat  — 只要 Hook，自己画 UI
 *
 *  详见各文件顶部注释。
 * ============================================================
 */

export { AIChatBox } from './AIChatBox';
export type { AIChatBoxProps } from './AIChatBox';

export { useAIChat, sendToAI } from './useAIChat';
export type { ChatMessage, UseAIChatOptions, UseAIChatReturn, SendToAIOptions } from './useAIChat';

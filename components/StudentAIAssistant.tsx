import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocalStorageState } from '../storage';

type ChatMessage = {
  id: string;
  role: 'ai' | 'student';
  content: string;
};

type AssistantProfile = {
  title: string;
  intro: string;
  checklist: string[];
  sample: string;
  quickPrompts: string[];
};

type AssistantSession = {
  fieldId: string;
  label: string;
  placeholder?: string;
  draft: string;
  anchorTop: number;
};

type StudentAIAssistantContextValue = {
  activeAssistant: AssistantSession | null;
  openAssistant: (session: AssistantSession) => void;
  syncAssistant: (session: Omit<AssistantSession, 'anchorTop'>) => void;
  closeAssistant: () => void;
  isAssistantOpen: (fieldId: string) => boolean;
};

const StudentAIAssistantContext = createContext<StudentAIAssistantContextValue | null>(null);

const createMessage = (role: ChatMessage['role'], content: string): ChatMessage => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  role,
  content,
});

const includesAny = (source: string, patterns: RegExp[]) => patterns.some((pattern) => pattern.test(source));

const getProfile = (label: string, placeholder?: string): AssistantProfile => {
  const text = `${label} ${placeholder ?? ''}`;

  if (includesAny(text, [/第一印象/, /印象/])) {
    return {
      title: '第一印象整理',
      intro: '可以先说“它像什么”，再说“哪里不一样”，最后补一句你的感受。',
      checklist: ['它最像哪种生物或机器', '你看到的一个相似点', '你看到的一个不同点'],
      sample: '我觉得它像一只机械狗，因为它也能走路和转向。不同的是它靠电池和程序控制，不会像真的动物那样自己思考。',
      quickPrompts: ['帮我起个头', '给我一个示范', '提醒我要点'],
    };
  }

  if (includesAny(text, [/思考/, /观点/, /为什么/, /参赛目标/, /目标是什么/])) {
    return {
      title: '观点表达整理',
      intro: '先说你的判断，再补“因为”，最后举一个例子，观点就会更站得住。',
      checklist: ['我的结论是什么', '我的理由是什么', '能举什么例子或场景'],
      sample: '我认为先看比赛规则最重要，因为如果方向不对，后面的努力就容易白做。比如项目很酷，但不合规，也拿不到好成绩。',
      quickPrompts: ['帮我理清逻辑', '给我一个示范', '帮我检查'],
    };
  }

  if (includesAny(text, [/DOF/, /自由度/])) {
    return {
      title: '自由度回答助手',
      intro: '这类题最稳的写法是“先列算式，再说原因”。',
      checklist: ['每条腿有几个关节', '一共有几条腿', '自由度多了为什么更难控制'],
      sample: '如果每条腿有 3 个关节，6 条腿就是 6 × 3 = 18 个自由度。自由度越多，机器人能做的动作越丰富，但控制起来也更复杂。',
      quickPrompts: ['帮我写算式', '给我一个示范', '帮我检查逻辑'],
    };
  }

  if (includesAny(text, [/结构命名/, /关键部分/, /部分/])) {
    return {
      title: '结构回答助手',
      intro: '先列出 3 个部分，再用“它负责……”补一句作用就可以了。',
      checklist: ['部件名称', '每个部件做什么', '它和整体有什么关系'],
      sample: '控制板负责发出指令，舵机负责带动关节转动，电池负责提供能量。三个部分一起配合，机器人才能稳定行动。',
      quickPrompts: ['帮我列 3 个部分', '给我一个示范', '帮我改顺'],
    };
  }

  if (includesAny(text, [/PWM/, /脉冲宽度/])) {
    return {
      title: 'PWM 回答助手',
      intro: '把它想成“信号有多宽，舵机就转到多大角度”会更容易写。',
      checklist: ['脉冲宽度变了什么会变', '舵机收到的是什么信号', '可以举 1ms/1.5ms/2ms 的例子'],
      sample: '因为舵机会根据脉冲宽度来判断该转到哪个角度，所以脉冲宽度一变化，舵机角度也会跟着变化。比如 1.5ms 常常可以看成中间位置。',
      quickPrompts: ['帮我讲简单一点', '给我一个示范', '帮我检查'],
    };
  }

  if (includesAny(text, [/SOP/, /工程记录/])) {
    return {
      title: '步骤记录助手',
      intro: '这类题最适合按“先、再、然后、最后”来写，清楚又好读。',
      checklist: ['先做什么', '再做什么', '最后怎么检查'],
      sample: '先拆解舵机并分类摆好零件，再拍照记录位置，然后写上名称和顺序，最后按记录一步步复原并检查能不能正常转动。',
      quickPrompts: ['帮我排步骤', '给我一个示范', '帮我检查顺序'],
    };
  }

  if (includesAny(text, [/Prompt/i, /咒语/])) {
    return {
      title: '提示词助手',
      intro: '先写主体，再写风格、材质、光效，最后补一个你最想强调的特点。',
      checklist: ['主体是什么', '风格是什么', '材质和光效是什么'],
      sample: '六足机器人，赛博风格，金属材质，蓝色光效，结构清晰，关节可见，带有散热孔。',
      quickPrompts: ['帮我拼提示词', '给我一个示范', '帮我改得更清楚'],
    };
  }

  if (includesAny(text, [/终极目标图/, /选择理由/, /目标图/])) {
    return {
      title: '选择理由助手',
      intro: '先说你选了哪一张，再说“为什么”，最好补 2 个具体理由。',
      checklist: ['我选的是哪一张', '它最打动我的 2 个点', '它更适合项目的原因'],
      sample: '我选 2 号图，因为它的骨架更清晰，关节位置也更合理。这样后面做外观说明和功能解释时会更容易。',
      quickPrompts: ['帮我写理由', '给我一个示范', '帮我更具体'],
    };
  }

  if (includesAny(text, [/核心色值/, /主色/])) {
    return {
      title: '配色回答助手',
      intro: '先写颜色编号，再说这种颜色给人的感觉，最后补一句为什么适合项目。',
      checklist: ['颜色编号是什么', '这种颜色感觉如何', '为什么适合机器人'],
      sample: '我们选 #00F2FF 作为主色，因为它看起来像冷静的科技蓝光，能突出六足机器人的未来感和速度感。',
      quickPrompts: ['帮我解释颜色', '给我一个示范', '帮我改顺'],
    };
  }

  if (includesAny(text, [/功能美学/, /美学解读/])) {
    return {
      title: '功能美学助手',
      intro: '可以按“哪里像功能、哪里像结构、整体给人什么感觉”来写。',
      checklist: ['哪个位置最像功能部件', '哪个细节最像结构设计', '整体风格是什么感觉'],
      sample: '图里的侧面开孔像散热结构，背部区域像电池仓，前端留出的空间像传感器位置，所以它不仅好看，也让人感觉这个机器人真的能工作。',
      quickPrompts: ['帮我分 3 点写', '给我一个示范', '帮我更像说明文'],
    };
  }

  if (includesAny(text, [/三要素/])) {
    return {
      title: '项目三要素助手',
      intro: '最简单的办法就是按 1、2、3 分条写，每条 1 句话。',
      checklist: ['问题是什么', '方案是什么', '独特性是什么'],
      sample: '1. 问题：校园夜间巡检效率低。2. 方案：用六足机器人完成巡检和拍摄。3. 独特性：它地形适应更强，能进入普通轮式设备不方便到达的区域。',
      quickPrompts: ['帮我分条', '给我一个示范', '帮我查漏补缺'],
    };
  }

  if (includesAny(text, [/申报书/])) {
    return {
      title: '申报书助手',
      intro: '先写“遇到了什么问题”，再写“你们怎么解决”，最后补上“证据和效果”。',
      checklist: ['项目解决什么问题', '用了什么方法', '有什么证据证明它有效'],
      sample: '我们的项目想解决复杂地面巡检困难的问题。我们设计了六足机器人来提升跨障碍能力，并通过结构图、测试照片和记录表来证明方案可行。',
      quickPrompts: ['帮我起草', '给我一个示范', '帮我改正式一点'],
    };
  }

  if (includesAny(text, [/Pitch/i, /脚本/, /答辩/])) {
    return {
      title: '路演脚本助手',
      intro: '可以按“我们是谁 → 问题是什么 → 我们怎么解决 → 为什么更好”来讲。',
      checklist: ['开头一句话介绍项目', '中间说问题和方案', '结尾留一句记忆点'],
      sample: '大家好，我们是六足机器人项目组。我们关注的是复杂地形巡检难的问题，所以设计了一台更灵活的六足机器人。希望它能让巡检更安全、更高效。',
      quickPrompts: ['帮我写开场', '给我一个示范', '帮我更像演讲'],
    };
  }

  return {
    title: '回答整理助手',
    intro: '先写事实，再写原因，最后补一句你的判断，这样最容易让人看懂。',
    checklist: ['我最想表达的重点', '支持这个重点的理由', '最后一句总结'],
    sample: '我最想表达的是这个方案很适合当前任务，因为它结构清楚、目标明确，而且更方便后续继续优化。',
    quickPrompts: ['帮我起个头', '给我一个示范', '帮我检查表达'],
  };
};

const buildDraftFeedback = (draft: string, profile: AssistantProfile) => {
  const suggestions: string[] = [];

  if (draft.trim().length < 28) suggestions.push('可以再具体一点，补上一句“为什么”或“怎么做到”');
  if (!/[，。；：]/.test(draft)) suggestions.push('试着分成两句来写，读起来会更清楚');
  if (!/因为|所以|先|再|最后|例如|比如/.test(draft)) suggestions.push('可以加一个连接词，比如“因为/所以/先/再”，逻辑会更顺');

  for (const item of profile.checklist) {
    if (suggestions.length >= 3) break;
    suggestions.push(`别忘了补上“${item}”`);
  }

  return `我看了你现在的内容，已经有基础了。接下来建议你再补这几步：\n1. ${suggestions[0]}\n2. ${suggestions[1]}\n3. ${suggestions[2]}`;
};

const buildReply = (profile: AssistantProfile, userText: string, draft: string) => {
  if (includesAny(userText, [/示范/, /例子/, /样例/, /模板/])) return `你可以先参考这版写法：\n${profile.sample}`;
  if (includesAny(userText, [/起个头/, /开头/, /第一句/])) {
    return `可以先这样开头：\n${profile.sample}\n\n你也可以只先写第一句，后面再慢慢补。`;
  }
  if (includesAny(userText, [/检查/, /看看/, /优化/, /修改/, /顺不顺/, /清不清楚/])) return buildDraftFeedback(draft || userText, profile);
  if (draft.trim()) return `${buildDraftFeedback(draft, profile)}\n\n如果你愿意，我下一条也可以继续帮你把它改得更像“可提交版本”。`;

  return `${profile.intro}\n\n你可以先抓这 3 个点：\n1. ${profile.checklist[0]}\n2. ${profile.checklist[1]}\n3. ${profile.checklist[2]}\n\n需要的话，我也能直接给你一个示范版本。`;
};

const clampDockTop = (anchorTop: number) => {
  if (typeof window === 'undefined') return 96;
  const minTop = 96;
  const bottomGap = 32;
  const dockHeight = Math.min(720, window.innerHeight - minTop - bottomGap);
  const maxTop = Math.max(minTop, window.innerHeight - dockHeight - bottomGap);
  return Math.min(Math.max(anchorTop - 18, minTop), maxTop);
};

const useStudentAIAssistant = () => useContext(StudentAIAssistantContext);

export const StudentAIAssistantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeAssistant, setActiveAssistant] = useState<AssistantSession | null>(null);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.classList.toggle('student-ai-dock-open', Boolean(activeAssistant));
    return () => document.body.classList.remove('student-ai-dock-open');
  }, [activeAssistant]);

  useEffect(() => {
    const handleForceClose = () => setActiveAssistant(null);
    window.addEventListener('student-ai-close', handleForceClose);
    return () => window.removeEventListener('student-ai-close', handleForceClose);
  }, []);

  return (
    <StudentAIAssistantContext.Provider
      value={{
        activeAssistant,
        openAssistant: (session) => setActiveAssistant(session),
        syncAssistant: (session) =>
          setActiveAssistant((prev) => (prev?.fieldId === session.fieldId ? { ...session, anchorTop: prev.anchorTop } : prev)),
        closeAssistant: () => setActiveAssistant(null),
        isAssistantOpen: (fieldId) => activeAssistant?.fieldId === fieldId,
      }}
    >
      {children}
    </StudentAIAssistantContext.Provider>
  );
};

export const StudentAIAssistant: React.FC<{
  fieldId: string;
  label: string;
  placeholder?: string;
  draft: string;
  disabled?: boolean;
}> = ({ fieldId, label, placeholder, draft, disabled }) => {
  const assistant = useStudentAIAssistant();

  useEffect(() => {
    if (!assistant?.isAssistantOpen(fieldId)) return;
    assistant.syncAssistant({ fieldId, label, placeholder, draft });
  }, [assistant, draft, fieldId, label, placeholder]);

  if (disabled || !assistant) return null;

  const isActive = assistant.isAssistantOpen(fieldId);

  return (
    <button
      type="button"
      onClick={(event) => {
        if (isActive) {
          assistant.closeAssistant();
          return;
        }

        assistant.openAssistant({
          fieldId,
          label,
          placeholder,
          draft,
          anchorTop: event.currentTarget.getBoundingClientRect().top,
        });
      }}
      className={`student-ai-trigger-btn inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-black shadow-[0_8px_18px_rgba(255,214,122,0.22)] transition-all hover:-translate-y-0.5 hover:brightness-105 ${
        isActive ? 'border-[#14213d]/30 bg-[#14213d] text-white' : 'border-[#14213d]/18 bg-[#ffd67a] text-[#14213d]'
      }`}
      aria-label={`打开 ${label} 的 AI助教窗口`}
      aria-pressed={isActive}
    >
      <span className="material-symbols-outlined text-[15px]">smart_toy</span>
      AI助教
    </button>
  );
};

export const StudentAIAssistantDockSpacer: React.FC = () => {
  return <div className="hexapod-assistant-spacer hidden shrink-0 lg:block" />;
};

export const StudentAIAssistantDock: React.FC = () => {
  const assistant = useStudentAIAssistant();
  const activeAssistant = assistant?.activeAssistant ?? null;
  const [input, setInput] = useState('');
  const [dockTop, setDockTop] = useState(96);
  const [messageMap, setMessageMap] = useLocalStorageState<Record<string, ChatMessage[]>>('futureide_student_ai_sessions', {});
  const listRef = useRef<HTMLDivElement | null>(null);

  const activeFieldId = activeAssistant?.fieldId ?? '';
  const messages = activeFieldId ? (messageMap[activeFieldId] ?? []) : [];
  const profile = useMemo(
    () => (activeAssistant ? getProfile(activeAssistant.label, activeAssistant.placeholder) : null),
    [activeAssistant],
  );

  useEffect(() => {
    if (!activeAssistant || !profile || messages.length > 0) return;
    const timer = window.requestAnimationFrame(() => {
      setMessageMap((prev) => ({
        ...prev,
        [activeAssistant.fieldId]: [
          createMessage('ai', `我是你的 AI 学习助教。当前这道题是“${activeAssistant.label}”。\n\n${profile.intro}`),
          createMessage('ai', `如果你一时不知道怎么写，可以先想这 3 点：\n1. ${profile.checklist[0]}\n2. ${profile.checklist[1]}\n3. ${profile.checklist[2]}`),
        ],
      }));
    });
    return () => window.cancelAnimationFrame(timer);
  }, [activeAssistant, messages.length, profile, setMessageMap]);

  useEffect(() => {
    if (!activeAssistant) return;
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [activeAssistant, messages]);

  useEffect(() => {
    if (!activeAssistant) return;
    const updateDockTop = () => setDockTop(clampDockTop(activeAssistant.anchorTop));
    updateDockTop();
    window.addEventListener('resize', updateDockTop);
    return () => window.removeEventListener('resize', updateDockTop);
  }, [activeAssistant]);

  useEffect(() => {
    if (!activeAssistant || !assistant) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') assistant.closeAssistant();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeAssistant, assistant]);

  if (!assistant || !activeAssistant || !profile) return null;

  const updateMessages = (updater: (current: ChatMessage[]) => ChatMessage[]) => {
    if (!activeFieldId) return;
    setMessageMap((prev) => ({
      ...prev,
      [activeFieldId]: updater(prev[activeFieldId] ?? []),
    }));
  };

  const sendMessage = (preset?: string) => {
    const content = (preset ?? input).trim();
    if (!content) return;

    updateMessages((current) => [
      ...current,
      createMessage('student', content),
      createMessage('ai', buildReply(profile, content, activeAssistant.draft)),
    ]);
    setInput('');
  };

  return (
    <aside
      className="student-ai-panel fixed right-4 z-[48] hidden min-h-0 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.14)] lg:flex lg:w-[344px] lg:flex-col xl:right-6 xl:w-[360px]"
      style={{
        top: `${dockTop}px`,
        height: 'min(720px, calc(100vh - 8rem))',
      }}
    >
      <div className="border-b border-slate-200 bg-[#14213d] px-5 py-4 text-white">
        <div className="mb-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => assistant.closeAssistant()}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-xs font-black transition-colors hover:bg-white/18"
          >
            <span className="material-symbols-outlined text-[16px]">keyboard_return</span>
            返回学习界面
          </button>
          <div className="text-[11px] font-semibold text-white/70">右侧独立模块</div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#ffd67a] text-[#14213d]">
            <span className="material-symbols-outlined text-[22px]">smart_toy</span>
          </div>
          <div className="min-w-0">
            <div className="text-base font-black">AI 学习助教</div>
            <div className="mt-1 line-clamp-2 text-xs font-semibold text-white/80">当前问题：{activeAssistant.label}</div>
            <div className="mt-1 text-xs font-semibold text-white/70">{profile.title}</div>
          </div>
        </div>
      </div>

      <div
        ref={listRef}
        className="min-h-0 flex-1 space-y-3 overflow-y-scroll overscroll-contain bg-slate-50/90 px-4 py-4"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={`student-ai-message rounded-2xl border px-3.5 py-3 text-sm leading-relaxed ${
              message.role === 'ai' ? 'border-slate-200 bg-white text-slate-700' : 'ml-8 border-cyan-200 bg-cyan-50 text-slate-800'
            }`}
          >
            <div className="mb-1 text-[11px] font-black text-slate-400">{message.role === 'ai' ? 'AI 助教' : '学生输入'}</div>
            <div className="whitespace-pre-wrap font-semibold">{message.content}</div>
          </div>
        ))}
      </div>

      <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-4">
        <div className="mb-3 flex flex-wrap gap-2">
          {profile.quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-black text-slate-700 transition-colors hover:bg-slate-100"
            >
              {prompt}
            </button>
          ))}
        </div>

        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
              event.preventDefault();
              sendMessage();
            }
          }}
          placeholder="继续和 AI 对话（Cmd/Ctrl + Enter 发送）"
          className="h-24 w-full resize-none rounded-2xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-200"
        />

        <button
          type="button"
          onClick={() => sendMessage()}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#14213d] px-4 py-3 text-sm font-black text-white transition-colors hover:bg-[#0f1a33]"
        >
          <span className="material-symbols-outlined text-[18px]">send</span>
          发送给 AI
        </button>
      </div>
    </aside>
  );
};

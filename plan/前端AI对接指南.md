# 前端 AI 对接指南

## 核心变化

**之前**：前端自己写系统提示词 → 传给 `/api/qwen-chat`
**现在**：前端只传 `scene` + `context` → 后端自动注入提示词

前端不再需要维护任何系统提示词文本。

---

## 新接口：`POST /api/ai-chat`

```typescript
{
  scene: string;                     // 必填：场景标识符
  messages: { role: string; content: string }[];  // 必填：对话历史
  context?: Record<string, string>;  // 推荐：课程/任务上下文
  model?: string;                    // 可选：覆盖默认模型
  temperature?: number;              // 可选：默认 0.7
  stream?: boolean;                  // 可选：默认 true（流式）
}
```

---

## Scene 场景对照表

| scene 值 | 使用场景 | 对应前端页面 |
|---|---|---|
| `IDE_BRAINSTORM` | IDE 开题阶段 | `IDEView.tsx` brainstorm |
| `IDE_MODELING` | IDE 建模阶段 | `IDEView.tsx` modeling |
| `IDE_ENGINEERING` | IDE 工程阶段 | `IDEView.tsx` engineering |
| `IDE_SIMULATION` | IDE 仿真阶段 | `IDEView.tsx` simulation |
| `COURSE_EDITOR` | 教师编辑课件 | `AIAssistantPanel.tsx` |
| `STUDENT_ASSISTANT` | 学生 AI 助教 | `StudentAIAssistant.tsx` |
| `COURSE_CREATOR_DESIGN` | 课程创建-设计 | `course-creator/design/page.tsx` |
| `COURSE_CREATOR_PREVIEW` | 课程创建-预览 | `course-creator/preview/page.tsx` |

---

## Context 上下文字段

### 通用字段（所有场景都可传，强烈建议传）

| 字段 | 说明 | 来源 |
|---|---|---|
| `courseName` | 课程名称 | `course.title` |
| `subject` | 学科 | `course.category` 或课程的学科字段 |

> **这是最重要的两个字段。** AI 会根据课程名称和学科自动调整领域知识和引导风格。
> 比如传 `subject: "自然科学"` 时，IDE 工程助手会输出"观察方案、实验步骤、数据记录"；
> 传 `subject: "机器人工程"` 时，会输出"控制逻辑、模块映射、调试步骤"。

### IDE 场景专用

| 字段 | 说明 |
|---|---|
| `courseContextText` | 兼容旧格式：一段完整的课程上下文文本。传了这个会优先使用，忽略结构化字段 |
| `week` | 当前周次 |
| `lesson` | 当前课时 |

### COURSE_EDITOR 专用

| 字段 | 说明 |
|---|---|
| `courseTitle` | 课程名称 |
| `courseCategory` | 课程分类 |
| `selectedWeek` | 编辑的周次（字符串） |
| `selectedLesson` | 编辑的课时（字符串） |
| `weekTitle` | 周标题 |
| `lessonTitle` | 课时标题 |

### STUDENT_ASSISTANT 专用

| 字段 | 说明 |
|---|---|
| `fieldLabel` | 当前任务/题目名称 |
| `fieldPlaceholder` | 输入框提示文字 |
| `studentDraft` | 学生已填写的内容 |

### COURSE_CREATOR_DESIGN 专用

| 字段 | 说明 |
|---|---|
| `mode` | 录入模式（轻量录入/标准录入/进阶录入） |
| `courseTitle` / `subject` / `grade` / `summary` / `objectives` | 基本信息 |
| `drivingQuestion` / `scenario` / `finalProduct` / `milestones` | 核心设计 |
| `coreTask` / `activityFlow` / `expectedOutcome` / `assessment` | 执行表 |

---

## 注意事项

### 1. 必须传课程信息

AI 回复质量取决于 context 的丰富程度。不传课程信息 = AI 不知道学生在上什么课。

```typescript
// ❌ 错误：不传课程信息，AI 不知道学科
fetch('/api/ai-chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    scene: 'STUDENT_ASSISTANT',
    messages: [{ role: 'user', content: '这个实验怎么做？' }],
  })
})

// ✅ 正确：传入课程和任务信息
fetch('/api/ai-chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    scene: 'STUDENT_ASSISTANT',
    messages: [{ role: 'user', content: '这个实验怎么做？' }],
    context: {
      courseName: '小荷长计划',
      subject: '自然科学',
      fieldLabel: '设计你的植物观察实验',
      studentDraft: '我想观察含羞草',
    }
  })
})
```

### 2. context 的值全部是 string 类型

```typescript
// ❌ 错误
context: { selectedWeek: 3 }

// ✅ 正确
context: { selectedWeek: String(3) }
// 或
context: { selectedWeek: '3' }
```

### 3. 不要在前端写系统提示词

```typescript
// ❌ 旧写法：前端维护提示词
const systemPrompt = `你是一个专业的课程设计助手...`;
sendToAI({ messages, systemPrompt });

// ✅ 新写法：只传 scene，后端处理提示词
fetch('/api/ai-chat', {
  body: JSON.stringify({ scene: 'COURSE_EDITOR', messages, context: {...} })
})
```

### 4. 流式 vs 非流式

- **默认 `stream: true`**（流式），返回 Vercel AI SDK text stream 格式
- 如果前端暂时用旧的 fetch 方式解析，传 `stream: false` 走非流式：

```typescript
const res = await fetch('/api/ai-chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    scene: 'COURSE_CREATOR_PREVIEW',
    messages: [...],
    context: {...},
    stream: false,  // ← 非流式，返回 JSON
  })
});
const data = await res.json();
console.log(data.content);  // AI 回复文本
```

### 5. 旧接口仍然可用

`POST /api/qwen-chat` 和 `POST /api/ai-assistant` 在过渡期保留，返回格式不变。可以逐步迁移。

### 6. 新增课程不需要改后端

无论未来增加什么课程（自然科学、无人机、创意绘画……），**后端提示词会自动适配**。前端只需确保 `context` 里有 `courseName` 和 `subject`。

---

## 迁移优先级

1. **`StudentAIAssistant.tsx`** — 学生体验最直接
2. **`IDEView.tsx`** — 删除前端 `stagePrompts`，改传 scene
3. **`AIAssistantPanel.tsx`** — 教师课程编辑器
4. **`course-creator/`** — 课程创建器

每个组件独立迁移，互不影响。

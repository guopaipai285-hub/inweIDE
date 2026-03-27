# AI 聊天系统重构计划：Vercel AI SDK + 系统提示词 + 豆包生图

> **状态：Phase 1-3 已完成（2026-03-27）**，Phase 4（清理旧代码）待前端验证稳定后执行。

## Context

当前 AI 聊天系统存在三个核心问题：
1. ~~**通用对话端点 (`POST /qwen-chat`) 没有系统提示词**，导致千问回复极其冗长~~ ✅ 已解决
2. ~~**系统提示词分散在 6 个前端文件中**，难以统一维护且暴露在客户端代码~~ ✅ 已迁移到后端
3. ~~**不支持 Tool Calling 和图片生成**，无法集成豆包生图能力~~ ✅ 已集成

目标：迁移到 Vercel AI SDK，后端统一管理系统提示词，集成火山引擎豆包文生图/图文生图工具。

---

## Phase 1：后端基础 — Vercel AI SDK + 提示词管理

### 1.1 安装后端依赖

**`backend/package.json`**：
- 新增：`ai`（Vercel AI SDK）、`@ai-sdk/openai`（兼容千问）、`zod`（tool 参数校验）
- 后续移除：`openai`（迁移完成后）

> **注意**：后端 tsconfig 是 `"module": "commonjs"`。Vercel AI SDK 提供 CJS 导出，应兼容。如遇问题需调整为 `"module": "node16"`。

### 1.2 创建提示词管理模块

创建 `backend/src/ai-prompts/` 目录：

```
backend/src/ai-prompts/
├── ai-prompts.module.ts
├── ai-prompts.service.ts          # getPrompt(scene, context) → string
└── prompts/
    ├── base-instructions.ts       # 共享基础指令（简洁、中文、K12 适配）
    ├── ide-brainstorm.ts          # 开题助手
    ├── ide-modeling.ts            # 工业设计助手
    ├── ide-engineering.ts         # 工程助手
    ├── ide-simulation.ts          # 仿真助手
    ├── course-editor.ts           # 课程编辑器助手（来自现有 COURSE_ASSISTANT_SYSTEM_PROMPT）
    ├── course-creator-design.ts   # 课程创建设计助手
    ├── course-creator-preview.ts  # 课程整合引擎
    └── student-assistant.ts       # 学生 AI 助教
```

**设计决策**：提示词存放在代码常量文件中（非数据库），便于版本控制和代码审查。每个文件导出 `(context: Record<string, string>) => string` 函数。

所有提示词共享的基础指令（`base-instructions.ts`）：
- 使用中文回复
- 回复简洁、结构化、可操作
- 适合 K12 阶段 STEAM 教育场景
- 不要输出冗长的开场白和结尾总结

**提示词来源对照表**：

| 场景 Scene | 当前所在文件 | 迁移到 |
|---|---|---|
| `IDE_BRAINSTORM` | `views/IDEView.tsx:838` | `prompts/ide-brainstorm.ts` |
| `IDE_MODELING` | `views/IDEView.tsx:839` | `prompts/ide-modeling.ts` |
| `IDE_ENGINEERING` | `views/IDEView.tsx:840` | `prompts/ide-engineering.ts` |
| `IDE_SIMULATION` | `views/IDEView.tsx:841` | `prompts/ide-simulation.ts` |
| `COURSE_EDITOR` | `backend/.../ai-chat.controller.ts:5-18` | `prompts/course-editor.ts` |
| `COURSE_CREATOR_DESIGN` | `views/course-creator/design/page.tsx` | `prompts/course-creator-design.ts` |
| `COURSE_CREATOR_PREVIEW` | `views/course-creator/preview/page.tsx` | `prompts/course-creator-preview.ts` |
| `STUDENT_ASSISTANT` | `components/StudentAIAssistant.tsx` | `prompts/student-assistant.ts` |

### 1.3 重写 `ai-chat.service.ts`

**文件**：`backend/src/ai-chat/ai-chat.service.ts`

用 Vercel AI SDK 替换 OpenAI SDK：

```typescript
import { createOpenAI } from '@ai-sdk/openai';
import { generateText, streamText } from 'ai';

// getProvider() → 创建千问 provider
const qwen = createOpenAI({
  apiKey: config.apiKey,
  baseURL: `${origin}/compatible-mode/v1`,
});

// chat() → generateText({ model: qwen(modelName), messages, temperature })
// chatStream() → streamText({ model, messages, temperature, tools?, maxSteps? })
```

### 1.4 重写 `ai-chat.controller.ts`

**文件**：`backend/src/ai-chat/ai-chat.controller.ts`

新增统一端点，保留旧端点做兼容：

```
POST /ai-chat    ← 新统一端点
  body: {
    scene: string;                    // 'IDE_BRAINSTORM' | 'COURSE_EDITOR' | ...
    messages: Message[];
    context?: Record<string, string>; // 动态上下文（课程名、周次等）
    model?: string;
    temperature?: number;
    stream?: boolean;                 // 默认 true
  }
```

流程：
1. `AiPromptsService.getPrompt(scene, context)` 获取系统提示词
2. 拼接为 `[{ role: 'system', content: systemPrompt }, ...messages]`
3. 流式：`streamText()` → `pipeDataStreamToResponse(result, res)`
4. 非流式：`generateText()` → `res.json(result)`

**旧端点 `POST /qwen-chat` 和 `POST /ai-assistant`**：保留为薄包装，委托到新逻辑。前端逐步迁移后再删除。

### 1.5 更新模块注册

**文件**：`backend/src/ai-chat/ai-chat.module.ts`
- 导入 `AiPromptsModule`

**文件**：`backend/src/app.module.ts`
- 注册 `AiPromptsModule`

---

## Phase 2：火山引擎豆包生图 + Tool Calling

### 2.1 系统配置扩展

**文件**：`backend/src/system-config/system-config.controller.ts`

新增豆包配置端点（与现有千问配置平行）：
- `GET /system-config/doubao` — 公开（隐藏密钥）
- `GET /system-config/doubao/full` — 仅管理员
- `PUT /system-config/doubao` — 仅管理员

配置结构（存入 SystemConfig 表，key = `'doubao'`）：
```json
{
  "accessKeyId": "AK...",
  "accessKeySecret": "SK...",
  "model": "doubao-seedream-3-0-t2i",
  "endpoint": "visual.volcengineapi.com"
}
```

> 无需 Prisma schema 迁移，SystemConfig 表已有通用 key-value 结构。

### 2.2 创建火山引擎图片服务

创建 `backend/src/ai-chat/volcengine-image.service.ts`：

**方法**：
- `textToImage(prompt, options?)` → `{ imageUrl, taskId }`
- `imageToImage(imageBase64, prompt, options?)` → `{ imageUrl, taskId }`

**技术要点**：
- 火山引擎 API 使用 HMAC-SHA256 签名认证（类似 AWS Signature V4）
- 图片生成是**异步任务**：提交任务 → 获取 taskId → 轮询结果（超时 60s，每 2s 轮询）
- 从 SystemConfig 读取 AK/SK

### 2.3 定义 Tool

创建 `backend/src/ai-chat/tools/image-generation.tool.ts`：

```typescript
import { tool } from 'ai';
import { z } from 'zod';

export function createImageTools(imageService: VolcengineImageService) {
  return {
    'text-to-image': tool({
      description: '根据文字描述生成图片。当用户请求创建、绘制或生成图片时使用。',
      parameters: z.object({
        prompt: z.string().describe('图片详细描述'),
        style: z.string().optional().describe('风格：卡通、写实、水彩等'),
        width: z.number().optional().default(1024),
        height: z.number().optional().default(1024),
      }),
      execute: async ({ prompt, style, width, height }) => {
        return imageService.textToImage(prompt, { style, width, height });
      },
    }),
    'image-edit': tool({
      description: '根据用户上传的图片和文字描述，编辑或重新生成图片。',
      parameters: z.object({
        sourceImageUrl: z.string().describe('原始图片 URL 或 base64'),
        prompt: z.string().describe('修改描述'),
        style: z.string().optional(),
      }),
      execute: async ({ sourceImageUrl, prompt, style }) => {
        return imageService.imageToImage(sourceImageUrl, prompt, { style });
      },
    }),
  };
}
```

### 2.4 工具集成到聊天流程

**文件**：`backend/src/ai-chat/ai-chat.service.ts`

在 `chatStream()` 中，根据场景决定是否启用工具：

```typescript
const result = streamText({
  model: qwen(modelName),
  messages: fullMessages,
  temperature,
  tools: enableTools ? createImageTools(this.volcengineImageService) : undefined,
  maxSteps: 3,  // 允许多步 tool use
});
```

> 千问-max 和千问-plus 支持 function calling，通过 OpenAI 兼容 API 格式。

---

## Phase 3：前端适配

### 3.1 简化 Vite 开发代理

**文件**：`vite.config.ts`

删除 `apiProxyPlugin` 中的 `/api/qwen-chat` 和 `/api/ai-assistant` 处理逻辑（保留 `/api/bing-images`），改用 Vite 内置 proxy：

```typescript
server: {
  port: 3000,
  host: '0.0.0.0',
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    }
  }
}
```

> `/api/bing-images` 代理可保留在 `apiProxyPlugin` 中（因为它直接代理 Bing，不走后端），或也迁移到后端。

### 3.2 安装前端 AI SDK 依赖

**`package.json`（根目录）**：
- 新增：`ai`（用于 `useChat` hook 和流式工具）
- 后续移除：`openai`

### 3.3 重写 `lib/ai-chat-kit/useAIChat.ts`

用 Vercel AI SDK 的 `useChat` hook 替换手写 fetch 逻辑：

```typescript
import { useChat } from 'ai/react';

export function useAIChat(options) {
  const chatResult = useChat({
    api: '/api/ai-chat',
    body: { scene: options.scene, context: options.context, model: options.model, temperature: options.temperature },
    onFinish: options.onResponse,
    onError: options.onError,
  });
  // 适配返回接口
}
```

**关键变更**：
- 删除 `systemPrompt` prop → 改为 `scene` + `context`
- `useChat` 自动处理流式、消息状态、tool 调用结果

### 3.4 更新 `lib/ai-chat-kit/AIChatBox.tsx`

- 接口：`systemPrompt` → `scene` + `context`
- 新增 tool result 渲染：检测 `message.toolInvocations`，若结果包含 `imageUrl`，渲染 `<img>` 标签

### 3.5 逐个迁移前端消费者

| 文件 | 变更 |
|---|---|
| `views/IDEView.tsx` | 删除 `stagePrompts` useMemo，改传 `scene: 'IDE_BRAINSTORM'` 等 + `context: { courseContextText }` |
| `components/course-editor/AIAssistantPanel.tsx` | 删除内联系统提示词，改传 `scene: 'COURSE_EDITOR'` + context |
| `components/StudentAIAssistant.tsx` | 删除 `buildSystemPrompt()`，改传 `scene: 'STUDENT_ASSISTANT'` + context |
| `views/course-creator/design/page.tsx` | 删除 `buildAssistantSystemPrompt()`，改传 `scene: 'COURSE_CREATOR_DESIGN'` + context |
| `views/course-creator/preview/page.tsx` | 删除 `buildAiPreviewSystemPrompt()`，改传 `scene: 'COURSE_CREATOR_PREVIEW'` + context（非流式） |
| `api.ts` / `apiClient.ts` | 更新 `requestIDETextChat()` 调用新 `/api/ai-chat` 端点 |

### 3.6 系统配置页面添加豆包配置

**文件**：`views/SystemConfigView.tsx`

在千问配置卡片下方新增豆包/火山引擎配置卡片：
- Access Key ID 输入框
- Access Key Secret 输入框（支持显示/隐藏）
- 模型名称（默认 `doubao-seedream-3-0-t2i`）
- 测试连接 + 保存按钮

**文件**：`services/configService.ts` / `types/config.ts`
- 扩展 `SystemConfig` 类型，添加 `doubao` 字段

---

## Phase 4：清理

- 删除 `api/qwen-chat.ts`、`api/ai-assistant.ts`
- 从前端 `package.json` 移除 `openai`
- 从后端 `package.json` 移除 `openai`
- 删除后端旧端点 `POST /qwen-chat`、`POST /ai-assistant`（或保留重定向）
- `services/qwenService.ts` 重命名为 `services/aiService.ts`

---

## 实施顺序

Phase 1 → 2 → 3 → 4，每个 Phase 可独立部署，旧前端兼容旧端点直到 Phase 3 完成。

建议先做 **Phase 1**（系统提示词 + Vercel AI SDK），立即解决回复冗长问题，再做 Phase 2（豆包生图）。

---

## 验证方法

1. **Phase 1 验证**：启动后端 `npm run start:dev`，用 curl 调用 `POST /api/ai-chat`，传入 `scene: 'IDE_BRAINSTORM'`，确认回复简洁、包含系统提示词效果
2. **Phase 2 验证**：调用 `POST /api/ai-chat` 发送"帮我画一个机器人"，确认 AI 返回 tool call → 豆包生图 → 返回图片 URL
3. **Phase 3 验证**：启动前端 `npm run dev`，在 IDE 聊天窗口输入"你好"，确认回复简洁不冗长；输入"画一个六足机器人"，确认图片显示在聊天中
4. **Phase 4 验证**：`npm run build` 前后端均成功，所有 AI 场景功能正常

## 关键文件清单

**后端需修改**：
- `backend/package.json`
- `backend/src/ai-chat/ai-chat.service.ts`
- `backend/src/ai-chat/ai-chat.controller.ts`
- `backend/src/ai-chat/ai-chat.module.ts`
- `backend/src/system-config/system-config.controller.ts`
- `backend/src/app.module.ts`

**后端需新建**：
- `backend/src/ai-prompts/` — 整个模块
- `backend/src/ai-chat/volcengine-image.service.ts`
- `backend/src/ai-chat/tools/image-generation.tool.ts`

**前端需修改**：
- `vite.config.ts`
- `package.json`
- `lib/ai-chat-kit/useAIChat.ts`
- `lib/ai-chat-kit/AIChatBox.tsx`
- `views/IDEView.tsx`
- `views/SystemConfigView.tsx`
- `views/course-creator/design/page.tsx`
- `views/course-creator/preview/page.tsx`
- `components/course-editor/AIAssistantPanel.tsx`
- `components/StudentAIAssistant.tsx`
- `api.ts` / `apiClient.ts`
- `services/qwenService.ts`
- `services/configService.ts`
- `types/config.ts`

**前端需删除**：
- `api/qwen-chat.ts`
- `api/ai-assistant.ts`

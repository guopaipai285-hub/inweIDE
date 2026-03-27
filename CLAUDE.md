# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

FutureIDE V1.7 — 基于 React + TypeScript + Vite 的 STEAM 教育平台，包含前端（SPA）和 NestJS 后端，使用 PostgreSQL 数据库，Docker Compose 编排部署。

核心功能：项目式学习（PBL）、在线 IDE、课程创建与管理、多角色权限（学生/教师/管理员）、AI 辅助（通义千问）、系统配置管理。

## 开发命令

### 前端（根目录）

```bash
npm install          # 安装依赖
npm run dev          # 启动开发服务器（端口 3000）
npm run build        # 生产构建（含图片压缩）
npm run preview      # 预览生产构建（端口 4173）
```

注意：`predev` 和 `prebuild` 钩子会自动执行 `npm run build:solo-theory-css` 构建 SOLO 理论页面的 Tailwind CSS。

### 后端（backend/ 目录）

```bash
cd backend
npm install          # 安装后端依赖
npm run start:dev    # 开发模式（watch，端口 8000）
npm run build        # NestJS 构建
npm run start:prod   # 生产模式启动

# Prisma 数据库
npm run prisma:generate   # 生成 Prisma Client
npm run prisma:migrate    # 执行数据库迁移
npm run prisma:studio     # 打开 Prisma Studio GUI
npm run prisma:seed        # 运行种子数据
```

### 部署

```bash
./deploy.sh          # 完整部署（需 root）
./quick-deploy.sh    # 快速更新部署
./local-deploy.sh    # 本地 Docker 部署
./check-deployment.sh  # 检查部署状态
```

CI/CD：`.github/workflows/deploy.yml` — push 到 `main` 或每日定时触发，通过 rsync 增量同步 + `docker compose up -d --build` 部署到腾讯云。

### 说明

项目**没有**配置 ESLint、Prettier、测试框架（Jest/Vitest）或 pre-commit hooks。TypeScript 严格模式已启用（`noUnusedLocals`、`noUnusedParameters`、`strictNullChecks` 等）。

## Git 协作规范

- **禁止**直接在 `main` 分支开发或 force push
- 开发前从最新 `main` 创建功能分支，使用前缀：`feat/`、`fix/`、`refactor/`、`docs/`、`codex/`
- 自测后通过 Pull Request 合并到 `main`
- 详见 `CONTRIBUTING.md`

## 核心架构

### 前端：单页面多视图（View-based SPA）

应用不使用路由库，而是通过 `ViewState` 类型 + `window.history.pushState` 管理视图切换：

- **`App.tsx`**：根组件，管理视图状态（`view`）、用户会话（`user`）、数据同步
- **`views/`**：各视图组件，全部通过 `React.lazy` 懒加载
- **`components/Sidebar.tsx`**：持久化侧边栏，跨视图导航

`ViewState` 类型定义在 `types.ts` 中，添加新视图需同步修改 `types.ts` → `views/` → `App.tsx`（懒加载）→ `Sidebar.tsx`（导航）。

### 后端：NestJS 模块化架构

位于 `backend/` 目录，使用 NestJS 11 + Prisma 7 + PostgreSQL 16。

关键模块：`auth`（JWT认证）、`users`、`courses`、`categories`、`enrollments`、`progress`、`submissions`、`ide-progress`、`ability-scores`、`ai-conversations`、`ai-chat`、`system-config`、`learning-events`。

数据库 Schema 定义在 `backend/prisma/schema.prisma`。

### 数据存储：双层策略

- **前端**：localStorage + 内存兜底（`storage.ts` 中的 `readJson`/`writeJson`/`useLocalStorageState`），所有写入经 500ms 防抖
- **后端**：PostgreSQL via Prisma ORM
- **数据同步**：App.tsx 在 mount 时从后端拉取进度/提交/IDE 状态，本地优先显示

核心 localStorage 键前缀：`futureide_`（如 `futureide_user_v2`、`futureide_courses_v1`、`futureide_system_config_v1`）。

### API 代理（开发环境）

`vite.config.ts` 中的 `apiProxyPlugin` 拦截前端 API 请求，在开发模式下充当 API 服务器：

| 端点 | 处理文件 | 说明 |
|------|----------|------|
| `/api/bing-images` | 内联 | Bing 图片搜索代理 |
| `/api/qwen-chat` | `api/qwen-chat.ts` | 通义千问聊天（流式） |
| `/api/ai-assistant` | `api/ai-assistant.ts` | 课程编辑器 AI 助手 |

添加新 API 端点：在 `api/` 创建处理文件 → 在 `vite.config.ts` 的 `apiProxyPlugin` 中添加路由 → 在 `api.ts` 或 `apiClient.ts` 中添加客户端调用。

### 用户角色与权限

三种角色：`student`、`teacher`、`admin`（定义在 `types.ts` 的 `UserRole` 枚举）。

权限检查集中在 `utils/permissions.ts`（`canEditCourse`、`canDeleteCourse`、`canViewCourse`、`canManageCategories`）。

管理员登录：用户名 `狮子乖乖`，默认密码 `admin123`（SHA-256 哈希，见 `utils/auth.ts`）。

### 课程系统

层级结构：`CourseConfig` → `WeekConfig[]` → `LessonConfig[]` → `sections[]` → `CourseContentBlock[]`（类型定义在 `types/course.ts`）。

课程可见性：`PRIVATE`、`PUBLIC`、`DRAFT`。

添加新内容块类型：扩展 `types/course.ts` → `components/course/ContentBlockRenderer.tsx`（渲染）→ `components/course-editor/ContentBlockEditor.tsx`（编辑）。

### 系统配置

管理员通过 `views/SystemConfigView.tsx` 配置通义千问 API Key/Base/Model。

配置优先级：系统配置页面（localStorage `futureide_system_config_v1`）> `.env.local` 环境变量 > 默认配置。

配置服务：`services/configService.ts`（`getSystemConfig`、`saveSystemConfig`、`testQwenConnection`）。

## 部署架构

Docker Compose 编排四个服务：

| 服务 | 镜像/构建 | 端口 | 说明 |
|------|-----------|------|------|
| `postgres` | `postgres:16-alpine` | 5432 | PostgreSQL 数据库，持久化 volume |
| `backend` | `./backend` Dockerfile | 8000 | NestJS API，启动时自动 `prisma migrate deploy` |
| `frontend` | 根目录 Dockerfile | 3000 | Vite 构建的 React 应用 |
| `nginx` | `nginx:alpine` | 80/443 | 反向代理，SSL 终端 |

网络：`futureide-network`（bridge）。

## 路径别名

```json
{ "@/*": ["./*"] }
```

示例：`import { User } from '@/types'`（`@` 映射到项目根目录）。

## 环境变量

**.env.local**（前端开发，可选）：
```bash
QWEN_API_KEY=your_key
QWEN_API_BASE=https://dashscope.aliyuncs.com/api/v1
VITE_API_URL=http://localhost:8000
```

**.env.production**（Docker Compose 使用）：
```bash
POSTGRES_USER / POSTGRES_PASSWORD / POSTGRES_DB
JWT_SECRET / JWT_EXPIRES_IN
QWEN_API_KEY
VITE_API_URL=http://backend:8000
```

## 项目常量

定义在 `constants.ts`，`DEFAULT_PROJECT_ID = '2'`（六足机器人）。`PROJECT_IDS` 对象包含所有 PBL 项目 ID 映射。

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

FutureIDE V1.7 是一个基于 React + TypeScript + Vite 的教育平台，面向 STEAM 教育场景。项目包含：
- 项目式学习系统（PBL）
- 在线 IDE 环境
- 课程创建与管理系统
- 多角色权限系统（学生/教师/管理员）
- AI 辅助功能（通义千问多模态大模型）
- 系统配置管理（管理员专用）

## 开发命令

```bash
# 开发环境
npm run dev          # 启动开发服务器（端口 3000）

# 构建
npm run build        # 生产构建

# 预览
npm run preview      # 预览生产构建
```

## 部署命令

```bash
# 本地部署
./local-deploy.sh    # 本地 Docker 部署

# 服务器部署
./deploy.sh          # 完整部署脚本（需 root）
./quick-deploy.sh    # 快速部署（更新代码）
./update.sh          # 更新应用

# 健康检查
./check-deployment.sh  # 检查部署状态
./healthcheck.sh       # 健康检查

# 备份
./backup.sh          # 备份数据
```

## 核心架构

### 1. 视图系统（View-based Architecture）

应用采用单页面多视图架构，所有视图通过 `ViewState` 类型管理：

```typescript
type ViewState = 'landing' | 'dashboard' | 'library' | 'ide' | 'project_detail' |
                 'solo_theory' | 'campus_course' | 'course_editor' |
                 'course_creator' | 'category_management' | 'system_config';
```

- **App.tsx**: 根组件，管理视图状态和用户会话
- **views/**: 各个视图组件（懒加载）
- **components/Sidebar.tsx**: 持久化侧边栏，跨视图导航

### 2. 数据存储架构

使用 localStorage + 内存兜底的混合存储策略：

**核心存储键**：
- `futureide_user_v2`: 用户信息（优先使用 v2）
- `futureide_progress_v1`: 学习进度
- `futureide_submissions_v1`: 作业提交
- `futureide_ide_progress_v1`: IDE 状态
- `futureide_categories_v1`: 课程分类
- `futureide_courses_v1`: 课程数据
- `futureide_system_config_v1`: 系统配置（API Key 等）

**存储工具**（storage.ts）：
- `readJson<T>(key, fallback)`: 读取 JSON
- `writeJson<T>(key, value)`: 写入 JSON（带内存兜底）
- `useLocalStorageState<T>(key, fallback, debounceMs)`: 防抖 Hook（默认 500ms）

### 3. 用户角色与权限系统

**角色枚举**（types.ts）：
```typescript
enum UserRole {
  STUDENT = 'student',   // 学生：可提交作业、查看公开课程
  TEACHER = 'teacher',   // 教师：可创建/编辑自己的课程
  ADMIN = 'admin'        // 管理员：可管理所有课程和分类
}
```

**权限检查**（utils/permissions.ts）：
- `canEditCourse(user, course)`: 检查编辑权限
- `canDeleteCourse(user, course)`: 检查删除权限
- `canViewCourse(user, course)`: 检查查看权限
- `canManageCategories(user)`: 检查分类管理权限

### 4. 课程系统架构

**课程数据结构**（types/course.ts）：
```
CourseConfig (课程)
  └─ WeekConfig[] (周)
      └─ LessonConfig[] (课时)
          └─ sections[] (章节)
              └─ CourseContentBlock[] (内容块)
```

**内容块类型**：
- `text`: 文本段落
- `heading`: 标题（支持时间范围、徽章）
- `link`: 外部链接
- `image`: 图片
- `video`: 视频
- `textarea`: 文本输入框
- `checkbox/radio`: 选择题
- `upload`: 文件上传
- `component`: 自定义组件
- `divider/spacer`: 分隔符/间距

**课程可见性**：
- `PRIVATE`: 私有（仅作者）
- `PUBLIC`: 公开（所有人）
- `DRAFT`: 草稿（仅作者）

### 5. API 代理架构

开发环境使用 Vite 插件代理 API 请求（vite.config.ts 中的 `apiProxyPlugin`）：

**代理端点**：
- `/api/bing-images`: Bing 图片搜索
- `/api/qwen-chat`: 通义千问聊天（流式）
- `/api/ai-assistant`: 课程编辑器 AI 助手

**后端 API**（api.ts）：
- `fetchProjectProgress(userId, projectId)`: 获取学习进度
- `saveProjectProgress(userId, projectId, data)`: 保存进度
- `fetchProjectSubmissions(userId, projectId)`: 获取提交记录
- `saveProjectSubmissions(userId, projectId, data)`: 保存提交
- `fetchIdeProgress(userId, projectId)`: 获取 IDE 状态
- `saveIdeProgress(userId, projectId, data)`: 保存 IDE 状态
- `requestIDETextChat(options)`: IDE AI 聊天（使用通义千问）

### 6. 管理员登录系统

**管理员账号**：
- 用户名：`狮子乖乖`
- 默认密码：`admin123`（SHA-256 哈希存储）
- 密码验证：`utils/auth.ts`

**登录流程**：
1. 用户选择"系统管理员"角色
2. 输入用户名和密码
3. 密码通过 SHA-256 哈希验证
4. 创建管理员用户对象（包含 `passwordHash` 字段）
5. 保存到 localStorage

**关键文件**：
- `components/AdminLoginForm.tsx` - 管理员登录表单
- `components/RoleSelectionModal.tsx` - 角色选择（学生/教师/管理员）
- `utils/auth.ts` - 密码哈希和验证
- `utils/userFactory.ts` - `createAdminUser()` 函数

### 7. 系统配置管理

**配置数据结构**（types/config.ts）：
```typescript
interface SystemConfig {
  qwen: {
    apiKey: string;
    apiBase: string;
    model: string; // 'qwen-turbo' | 'qwen-plus' | 'qwen-max'
  };
  updatedAt: number;
  updatedBy: string;
}
```

**配置服务**（services/configService.ts）：
- `getSystemConfig()`: 获取配置（优先 localStorage，回退到环境变量）
- `saveSystemConfig(config, user)`: 保存配置（仅管理员）
- `testQwenConnection(apiKey, apiBase)`: 测试 API 连接

**配置页面**（views/SystemConfigView.tsx）：
- 仅管理员可访问
- API Key 输入（支持显示/隐藏）
- API Base URL 配置
- 默认模型选择
- 测试连接功能
- 保存配置功能

**API 调用流程**：
1. API 端点（`api/qwen-chat.ts`, `api/ai-assistant.ts`）调用 `getSystemConfig()`
2. 优先使用 localStorage 中的配置
3. 如果 localStorage 无配置，回退到 `.env.local` 环境变量
4. 如果 API Key 缺失或为占位符，返回错误提示

### 8. IDE 系统
- `fetchProjectSubmissions(userId, projectId)`: 获取提交记录
- `saveProjectSubmissions(userId, projectId, data)`: 保存提交
- `fetchIdeProgress(userId, projectId)`: 获取 IDE 状态
- `saveIdeProgress(userId, projectId, data)`: 保存 IDE 状态
- `requestIDETextChat(options)`: IDE AI 聊天

### 6. IDE 系统

**IDE 阶段**（types.ts）：
```typescript
type IDEStage = 'brainstorm' | 'modeling' | 'engineering' | 'simulation';
```

**IDE 状态**：
```typescript
interface IDEProjectTelemetry {
  currentStage: IDEStage;
  designGenerated: boolean;
  isRunning: boolean;
  brainstormChats: IDEChatMessage[];
  modelingMessages: IDEChatMessage[];
  engineeringMessages: IDEChatMessage[];
  updatedAt: number;
}
```

### 7. 数据迁移系统

**迁移工具**（utils/migration.ts）：
- `migrateUserData()`: 从 v1 迁移到 v2
- `migrateCourseData(userId)`: 迁移课程数据
- `getUserStorageKey()`: 获取当前存储键（优先 v2）

**分类迁移**（utils/categoryMigration.ts）：
- `DEFAULT_CATEGORIES`: 默认分类列表
- 自动初始化分类数据

## 环境变量

**.env.local**（可选，优先使用系统配置页面）：
```bash
# 通义千问 API 配置（可选）
# 如果在系统配置页面设置了 API Key，将优先使用页面配置
QWEN_API_KEY=your_key            # 通义千问 API 密钥
QWEN_API_BASE=https://dashscope.aliyuncs.com/api/v1  # 通义千问 API 地址

# 后端 API URL（如果需要）
VITE_API_URL=http://localhost:8000
```

**配置优先级**：
1. 系统配置页面（localStorage）- 最高优先级
2. .env.local 环境变量 - 备用配置
3. 默认配置 - 最低优先级

**推荐配置方式**：
- 生产环境：使用系统配置页面（管理员登录后配置）
- 开发环境：可使用 .env.local 快速配置

## 路径别名

tsconfig.json 配置了路径别名：
```json
{
  "paths": {
    "@/*": ["./*"]
  }
}
```

使用示例：`import { User } from '@/types'`

## 构建优化

**代码分割**（vite.config.ts）：
- `react-vendor`: React 核心库
- `framer-motion`: 动画库
- `image-compression`: 图片压缩
- `three`: Three.js（自动分离）

**优化配置**：
- Chunk 大小警告限制：600KB
- 生产环境关闭 sourcemap
- 使用 esbuild 压缩

## 部署架构

**Docker 部署**：
- 使用 Node.js 20 Alpine 镜像
- 端口：3000
- 使用 PM2 进程管理
- Nginx 反向代理（80/443）

**PM2 配置**（ecosystem.config.js）：
- 单实例运行
- 内存限制：1GB
- 自动重启
- 日志路径：`/var/log/futureide-*.log`

## 开发注意事项

1. **防抖写入**：所有 localStorage 写入都经过 500ms 防抖，避免频繁写入
2. **内存兜底**：localStorage 写入失败时自动使用内存存储
3. **懒加载**：所有视图组件使用 React.lazy 懒加载
4. **权限检查**：修改课程/分类前必须检查用户权限
5. **数据迁移**：新用户自动从 v1 迁移到 v2
6. **API 密钥安全**：API 密钥存储在 localStorage（管理员配置）或环境变量，不暴露到客户端代码
7. **流式响应**：通义千问支持流式响应
8. **TypeScript 严格模式**：启用所有严格检查选项
9. **密码安全**：管理员密码使用 SHA-256 哈希存储，不存储明文
10. **配置优先级**：系统配置页面 > 环境变量 > 默认配置

## 常见任务

### 添加新视图
1. 在 `types.ts` 中添加 `ViewState` 类型
2. 在 `views/` 创建视图组件
3. 在 `App.tsx` 中添加懒加载导入
4. 在 `Sidebar.tsx` 中添加导航项

### 添加新课程内容块类型
1. 在 `types/course.ts` 中扩展 `CourseContentBlock` 类型
2. 在 `components/course/ContentBlockRenderer.tsx` 中添加渲染逻辑
3. 在 `components/course-editor/ContentBlockEditor.tsx` 中添加编辑器

### 添加新 API 端点
1. 在 `api/` 目录创建端点文件（如 `api/new-endpoint.ts`）
2. 在 `vite.config.ts` 的 `apiProxyPlugin` 中添加代理规则
3. 在 `api.ts` 中添加客户端调用函数

### 修改用户权限
1. 在 `types.ts` 中修改 `UserPermissions` 接口
2. 在 `utils/permissions.ts` 中更新权限检查逻辑
3. 在 `utils/userFactory.ts` 中更新默认权限

### 配置通义千问 API（管理员）
1. 使用管理员账号登录（用户名：狮子乖乖，密码：admin123）
2. 在侧边栏点击"系统配置"
3. 输入通义千问 API Key（从阿里云百炼平台获取）
4. 可选：修改 API Base URL 和默认模型
5. 点击"测试连接"验证配置
6. 点击"保存配置"

### 修改管理员密码
1. 在 `utils/auth.ts` 中修改 `ADMIN_ACCOUNT.passwordHash`
2. 使用以下代码生成新密码的哈希：
```typescript
import { hashPassword } from './utils/auth';
const hash = await hashPassword('your_new_password');
console.log(hash);
```

## 项目常量

**项目 ID**（constants.ts）：
```typescript
PROJECT_IDS = {
  SMART_GREENHOUSE: '1',      // 智能温室大棚
  HEXAPOD_ROBOT: '2',         // 六足机器人（默认）
  AI_ASSISTANT: '4',          // 友好型 AI 助手
  CAMPUS_DESIGNER: '5',       // 未来校园设计师
  STICKMAN_VISUALIZATION: '6', // 火柴人可视化思维
  STEAM_PAINTING: '7',        // Steam创意绘画
  PIY_DRONE: '8',             // Piy无人机智造
  EMOTION_TREE: '9'           // 会呼吸的音乐情感树
}
```

**默认项目**：`DEFAULT_PROJECT_ID = '2'`（六足机器人）

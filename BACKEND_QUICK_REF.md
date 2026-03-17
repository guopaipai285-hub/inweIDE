# FutureIDE Backend - 快速参考

## 🎉 项目状态：全部完成！

- ✅ 阶段 1：基础后端和数据库
- ✅ 阶段 2：学习数据模块
- ✅ 阶段 3：能力评分系统

## 🚀 快速启动

```bash
cd backend
./start.sh
```

## 🔑 默认账号

**管理员**:
- 用户名: `狮子乖乖`
- 密码: `admin123`

## 📡 API 地址

- 后端: http://localhost:8000/api
- Prisma Studio: `npm run prisma:studio`

## 🛠️ 常用命令

```bash
# 开发模式
npm run start:dev

# 生产构建
npm run build

# 数据库迁移
npm run prisma:migrate

# 查看数据库
npm run prisma:studio

# 初始化数据
npm run prisma:seed
```

## 📋 核心 API

### 认证（4 个）
- POST /api/auth/register - 注册
- POST /api/auth/login - 登录
- POST /api/auth/admin-login - 管理员登录
- GET /api/auth/me - 当前用户

### 课程（7 个）
- GET /api/courses - 课程列表
- POST /api/courses - 创建课程
- PUT /api/courses/:id - 更新课程
- POST /api/courses/:id/publish - 发布课程

### 分类（5 个）
- GET /api/categories - 分类列表
- POST /api/categories - 创建分类（管理员）

### 选课（5 个）
- POST /api/enrollments - 选课
- GET /api/enrollments/my-courses - 我的选课

### 学习进度（5 个）
- GET /api/progress/:courseId - 获取进度
- POST /api/progress/:courseId/lesson - 标记课时完成

### 作业提交（6 个）
- POST /api/submissions - 提交作业
- PUT /api/submissions/:id/grade - 批改作业（教师）

### IDE 进度（9 个）
- GET /api/ide-progress/:courseId - 获取 IDE 进度
- POST /api/ide-progress/:courseId/chat - 添加聊天消息

### 能力评分（5 个）✨ 新增
- POST /api/ability-scores/:courseId/calculate - 计算评分
- GET /api/ability-scores/:courseId - 获取评分
- GET /api/ability-scores/course/:courseId/ranking - 排行榜

**总计**: 49 个 API 端点

## 🗄️ 数据库

**连接**: PostgreSQL
**Schema**: 9 个核心表
- User, Course, Category
- Enrollment, LearningProgress
- Submission, IDEProgress
- AbilityScore, SystemConfig

## 📦 技术栈

- NestJS 11
- Prisma 7
- PostgreSQL
- JWT + bcrypt

## 🎯 能力评分系统

### 5 大维度
1. 课程完成度（25%）
2. 作业质量（30%）
3. IDE 交互（25%）
4. 学习活跃度（15%）
5. 能力提升（5%）

### 等级划分
- S（90-100）：优秀
- A（80-89）：良好
- B（70-79）：中等
- C（60-69）：及格
- D（0-59）：不及格

### 自动触发
- 标记课时完成 → 触发评分
- 提交作业 → 触发评分
- 批改作业 → 触发评分

## 🔧 故障排除

### PostgreSQL 未运行
```bash
brew services start postgresql@16
```

### 数据库重置
```bash
npx prisma migrate reset
```

### 端口被占用
修改 `.env` 中的 `PORT`

## 📚 文档

- 完整文档: `backend/README.md`
- 阶段 1 总结: `BACKEND_IMPLEMENTATION_SUMMARY.md`
- 阶段 2 总结: `STAGE2_COMPLETE.md`
- 阶段 3 总结: `STAGE3_COMPLETE.md`
- 项目完成报告: `PROJECT_COMPLETE_REPORT.md`

## 🎊 下一步

**前端集成**:
1. 更新前端 API 调用
2. 创建评分展示组件
3. 实现雷达图可视化
4. 实现排行榜页面
5. 数据迁移工具


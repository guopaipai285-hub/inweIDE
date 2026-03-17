# FutureIDE V1.7 - 前后端集成测试指南

## 测试环境准备

### 1. 后端服务启动

```bash
cd backend

# 安装依赖（首次运行）
npm install

# 配置数据库（首次运行）
# 创建 .env 文件
cat > .env << EOF
DATABASE_URL="postgresql://postgres:password@localhost:5432/futureide?schema=public"
JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRES_IN="7d"
PORT=8000
EOF

# 运行数据库迁移（首次运行）
npx prisma migrate dev

# 启动开发服务器
npm run start:dev
```

后端服务将在 `http://localhost:8000` 启动。

### 2. 前端服务启动

```bash
# 在项目根目录
npm install  # 首次运行

# 启动开发服务器
npm run dev
```

前端服务将在 `http://localhost:3000` 启动。

## 测试流程

### 阶段 1: 用户认证测试

#### 1.1 学生注册
1. 打开浏览器访问 `http://localhost:3000`
2. 点击"开始学习"或注册按钮
3. 选择"学生"角色
4. 填写信息：
   - 姓名：张三
   - 学号：2024001
   - 邮箱：zhangsan@example.com（可选）
   - 性别：男
   - 年龄：15
5. 点击"注册"
6. **预期结果**：
   - 注册成功，自动登录
   - localStorage 中保存了 `futureide_auth_token`
   - 进入 Dashboard 视图

#### 1.2 教师注册
1. 退出登录
2. 选择"教师"角色
3. 填写信息：
   - 姓名：李老师
   - 工号：T2024001
   - 邮箱：liteacher@example.com
4. 点击"注册"
5. **预期结果**：
   - 注册成功，进入 Dashboard
   - 侧边栏显示"课程管理"入口

#### 1.3 管理员登录
1. 退出登录
2. 选择"系统管理员"角色
3. 输入：
   - 用户名：狮子乖乖
   - 密码：admin123
4. 点击"登录"
5. **预期结果**：
   - 登录成功
   - 侧边栏显示"系统配置"和"分类管理"

### 阶段 2: 课程系统测试

#### 2.1 浏览课程
1. 使用学生账号登录
2. 点击侧边栏"课程库"
3. **预期结果**：
   - 显示课程列表
   - 可以按分类筛选
   - 显示课程封面、标题、难度

#### 2.2 选课
1. 在课程库中选择"六足机器人"课程
2. 点击"选课"或"开始学习"
3. **预期结果**：
   - 后端创建 Enrollment 记录
   - 课程 enrolledCount +1
   - 进入课程详情页

### 阶段 3: 学习进度测试

#### 3.1 完成课时
1. 在课程详情页，选择 Week 1
2. 完成第一课时的任务：
   - 填写"第一印象"文本框
   - 点击"提交"
3. 点击"标记完成"按钮
4. **预期结果**：
   - 后端保存 LearningProgress
   - 后端自动触发评分计算
   - 进度条更新
   - 显示完成动画

#### 3.2 提交作业
1. 继续完成 Week 2 的课时
2. 填写作业提交框（如 PWM 任务、SOP 任务）
3. 点击"提交"
4. **预期结果**：
   - 后端保存 Submission
   - 后端自动触发评分计算
   - 显示"已提交"状态

### 阶段 4: IDE 交互测试

#### 4.1 使用 IDE
1. 点击侧边栏"IDE 工作台"
2. 进入 Brainstorm 阶段
3. 与 AI 进行对话（至少 3 轮）
4. 切换到 Modeling 阶段
5. 生成设计
6. **预期结果**：
   - 后端保存 IDEProgress
   - 记录聊天消息
   - 记录当前阶段
   - 记录设计生成状态

### 阶段 5: 能力评分测试

#### 5.1 查看 Dashboard 评分
1. 返回 Dashboard 视图
2. 滚动到"能力评分"区域
3. **预期结果**：
   - 显示 AbilityScoreCard 组件
   - 显示 5 大维度评分：
     - 课程完成度
     - 作业质量
     - IDE 交互
     - 学习活跃度
     - 能力提升
   - 显示总分和等级（S/A/B/C/D）
   - 显示最近的评分记录列表

#### 5.2 查看课程详情评分
1. 进入"六足机器人"课程详情
2. 在 Week Selector 下方查看评分区域
3. **预期结果**：
   - 显示 AbilityScoreCard（评分卡片）
   - 显示 AbilityScoreRadar（雷达图）
   - 5 个维度的分数可视化

#### 5.3 验证评分计算
1. 打开浏览器开发者工具 → Network 标签
2. 完成一个新的课时
3. 观察网络请求
4. **预期结果**：
   - 看到 `POST /api/progress/:userId/:courseId/lesson` 请求
   - 后端返回成功
   - 后端自动触发评分计算（异步，不阻塞响应）
   - 刷新页面后，评分更新

### 阶段 6: 数据迁移测试

#### 6.1 准备旧数据
1. 在浏览器控制台执行：
```javascript
// 模拟旧的 localStorage 数据
localStorage.setItem('futureide_progress_v1', JSON.stringify({
  'user123_course456': {
    weeks: {
      '1': { lessonsCompleted: [1, 2] },
      '2': { lessonsCompleted: [1] }
    }
  }
}));

localStorage.setItem('futureide_submissions_v1', JSON.stringify({
  'user123_course456': {
    '1.1.impression': '这是一个测试提交',
    '2.1.pwm_task': 'PWM 测试内容'
  }
}));
```

#### 6.2 执行迁移
1. 刷新页面，重新登录
2. 系统检测到旧数据，提示迁移
3. 点击"开始迁移"
4. **预期结果**：
   - 显示迁移进度
   - 迁移完成后显示成功消息
   - localStorage 标记 `futureide_migrated_to_backend = true`
   - 数据已保存到数据库

#### 6.3 验证迁移结果
1. 打开 Prisma Studio：
```bash
cd backend
npx prisma studio
```
2. 查看数据表：
   - LearningProgress 表有新记录
   - Submission 表有新记录
3. **预期结果**：
   - 数据完整迁移
   - 前端显示正确

### 阶段 7: 教师功能测试

#### 7.1 查看学生数据
1. 使用教师账号登录
2. 进入"课程管理"
3. 选择一个课程
4. 点击"查看学生"
5. **预期结果**：
   - 显示选课学生列表
   - 显示每个学生的进度
   - 显示每个学生的评分

#### 7.2 批改作业
1. 选择一个学生的作业
2. 输入分数和反馈
3. 点击"提交批改"
4. **预期结果**：
   - 后端保存批改结果
   - 后端自动触发评分重新计算
   - 学生的评分更新

### 阶段 8: 排行榜测试

#### 8.1 查看课程排行榜
1. 使用学生账号登录
2. 进入课程详情页
3. 点击"排行榜"按钮（如果有）
4. **预期结果**：
   - 显示 Leaderboard 组件
   - 显示前 10 名学生
   - 前三名有特殊样式（金银铜牌）
   - 显示每个学生的总分和等级

## 验证清单

### 后端 API 验证

使用 curl 或 Postman 测试 API：

```bash
# 1. 注册用户
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "测试用户",
    "studentId": "TEST001",
    "email": "test@example.com",
    "role": "STUDENT"
  }'

# 2. 登录
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"studentId": "TEST001"}'

# 保存返回的 token
TOKEN="<your-token>"

# 3. 获取课程列表
curl http://localhost:8000/api/courses \
  -H "Authorization: Bearer $TOKEN"

# 4. 选课
curl -X POST http://localhost:8000/api/enrollments \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"courseId": "<course-id>"}'

# 5. 保存学习进度
curl -X PUT http://localhost:8000/api/progress/<user-id>/<course-id> \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "weeks": {
        "1": {"lessonsCompleted": [1, 2]}
      }
    }
  }'

# 6. 获取能力评分
curl http://localhost:8000/api/ability-scores/<course-id> \
  -H "Authorization: Bearer $TOKEN"
```

### 数据库验证

使用 Prisma Studio 或 SQL 查询：

```bash
cd backend
npx prisma studio
```

检查表：
- User: 用户是否创建成功
- Course: 课程数据是否正确
- Enrollment: 选课记录是否存在
- LearningProgress: 进度数据是否保存
- Submission: 作业提交是否保存
- IDEProgress: IDE 状态是否保存
- AbilityScore: 评分记录是否生成

### 前端验证

1. **localStorage 检查**：
   - 打开浏览器开发者工具 → Application → Local Storage
   - 检查 `futureide_auth_token` 是否存在
   - 检查 `futureide_migrated_to_backend` 标记

2. **网络请求检查**：
   - 打开 Network 标签
   - 观察 API 请求和响应
   - 确认 JWT Token 在请求头中

3. **控制台检查**：
   - 打开 Console 标签
   - 检查是否有错误信息
   - 检查评分计算日志

## 常见问题排查

### 1. 后端无法启动
- 检查 PostgreSQL 是否运行
- 检查 .env 文件配置
- 检查端口 8000 是否被占用
- 运行 `npm run start:dev` 查看错误日志

### 2. 前端无法连接后端
- 检查后端是否启动（访问 http://localhost:8000）
- 检查 CORS 配置
- 检查 vite.config.ts 中的代理配置

### 3. 评分不显示
- 检查是否完成了课时或提交了作业
- 检查后端日志，确认评分计算是否触发
- 使用 Prisma Studio 检查 AbilityScore 表
- 刷新页面重新加载评分

### 4. 数据迁移失败
- 检查 localStorage 中是否有旧数据
- 检查后端 API 是否正常
- 查看浏览器控制台错误信息
- 检查用户是否已登录

### 5. JWT Token 过期
- 重新登录获取新 Token
- 检查 JWT_EXPIRES_IN 配置（默认 7 天）
- 清除 localStorage 中的旧 Token

## 性能测试

### 1. 评分计算性能
- 完成 10 个课时，观察评分计算时间
- 预期：< 500ms

### 2. API 响应时间
- 使用浏览器 Network 标签测量
- 预期：
  - 获取课程列表：< 200ms
  - 保存进度：< 200ms
  - 获取评分：< 100ms（有缓存）

### 3. 前端渲染性能
- 使用 React DevTools Profiler
- 检查组件渲染时间
- 优化慢速组件

## 测试完成标准

- [ ] 用户注册/登录成功
- [ ] 课程选课成功
- [ ] 学习进度保存成功
- [ ] 作业提交成功
- [ ] IDE 状态保存成功
- [ ] 评分自动触发成功
- [ ] Dashboard 显示评分
- [ ] ProjectDetail 显示评分
- [ ] 数据迁移成功
- [ ] 教师查看学生数据成功
- [ ] 排行榜显示正确
- [ ] 无控制台错误
- [ ] 无网络请求失败
- [ ] 数据库数据完整

## 下一步工作

测试通过后，可以进行：
1. 添加单元测试和集成测试
2. 优化性能（Redis 缓存）
3. 添加更多可视化组件
4. 部署到生产环境
5. 用户培训和文档完善

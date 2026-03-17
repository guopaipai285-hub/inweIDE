# FutureIDE Backend API

基于 NestJS + Prisma + PostgreSQL 的后端服务。

## 技术栈

- **框架**: NestJS 11
- **数据库**: PostgreSQL
- **ORM**: Prisma 7
- **认证**: JWT (passport-jwt)
- **密码加密**: bcrypt

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

编辑 `.env` 文件：

```bash
# 数据库配置
DATABASE_URL="postgresql://futureide:futureide123@localhost:5432/futureide?schema=public"

# JWT 配置
JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRES_IN="7d"

# 服务器配置
PORT=8000
NODE_ENV="development"

# CORS 配置
CORS_ORIGIN="http://localhost:3000"
```

### 3. 安装 PostgreSQL

#### macOS (使用 Homebrew)

```bash
brew install postgresql@16
brew services start postgresql@16
```

#### 创建数据库和用户

```bash
# 连接到 PostgreSQL
psql postgres

# 创建用户和数据库
CREATE USER futureide WITH PASSWORD 'futureide123';
CREATE DATABASE futureide OWNER futureide;
GRANT ALL PRIVILEGES ON DATABASE futureide TO futureide;
\q
```

### 4. 运行数据库迁移

```bash
# 生成 Prisma Client
npm run prisma:generate

# 创建数据库表
npm run prisma:migrate
```

### 5. 启动开发服务器

```bash
npm run start:dev
```

服务器将运行在 `http://localhost:8000`

## API 端点

### 认证 (Auth)

- `POST /api/auth/register` - 用户注册（学生/教师）
- `POST /api/auth/login` - 用户登录（学生/教师）
- `POST /api/auth/admin-login` - 管理员登录（密码验证）
- `GET /api/auth/me` - 获取当前用户信息

### 用户 (Users)

- `GET /api/users/:id` - 获取用户详情
- `PUT /api/users/:id` - 更新用户信息
- `GET /api/users/:id/stats` - 获取用户统计

### 课程 (Courses)

- `GET /api/courses` - 获取课程列表（支持分页和筛选）
- `GET /api/courses/:id` - 获取课程详情
- `POST /api/courses` - 创建课程（教师/管理员）
- `PUT /api/courses/:id` - 更新课程
- `DELETE /api/courses/:id` - 删除课程
- `POST /api/courses/:id/publish` - 发布课程
- `GET /api/courses/:id/students` - 获取选课学生列表

### 分类 (Categories)

- `GET /api/categories` - 获取分类列表
- `GET /api/categories/:id` - 获取分类详情
- `POST /api/categories` - 创建分类（管理员）
- `PUT /api/categories/:id` - 更新分类（管理员）
- `DELETE /api/categories/:id` - 删除分类（管理员）

## 数据库架构

### 核心表

- **User**: 用户表（学生/教师/管理员）
- **Course**: 课程表
- **Category**: 分类表
- **Enrollment**: 选课表
- **LearningProgress**: 学习进度表
- **Submission**: 作业提交表
- **IDEProgress**: IDE 进度表
- **AbilityScore**: 能力评分表
- **SystemConfig**: 系统配置表

### 查看数据库

使用 Prisma Studio 可视化管理数据库：

```bash
npm run prisma:studio
```

## 开发命令

```bash
# 开发模式（热重载）
npm run start:dev

# 生产构建
npm run build

# 生产模式运行
npm run start:prod

# Prisma 命令
npm run prisma:generate  # 生成 Prisma Client
npm run prisma:migrate   # 运行数据库迁移
npm run prisma:studio    # 打开 Prisma Studio
```

## 权限系统

### 角色

- **STUDENT**: 学生 - 可选课、提交作业、查看自己的数据
- **TEACHER**: 教师 - 可创建/编辑自己的课程、查看学生数据
- **ADMIN**: 管理员 - 可管理所有课程、分类、系统配置

### 守卫

- **JwtAuthGuard**: JWT 认证守卫
- **RolesGuard**: 角色权限守卫

### 使用示例

```typescript
@Post()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.TEACHER, UserRole.ADMIN)
async createCourse(@Request() req: any, @Body() data: any) {
  return this.coursesService.create(req.user.id, data);
}
```

## 下一步

### 阶段 2: 学习数据模块（待实现）

- Enrollments 模块（选课管理）
- Progress 模块（学习进度）
- Submissions 模块（作业提交）
- IDEProgress 模块（IDE 状态）

### 阶段 3: 能力评分系统（待实现）

- AbilityScores 模块
- 评分计算服务
- 评分触发机制
- Redis 缓存层

## 故障排除

### 数据库连接失败

检查 PostgreSQL 是否运行：

```bash
brew services list
```

### Prisma 迁移失败

重置数据库：

```bash
npx prisma migrate reset
```

### 端口被占用

修改 `.env` 中的 `PORT` 配置。

## 许可证

MIT

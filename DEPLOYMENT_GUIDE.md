# FutureIDE V1.7 - 生产环境部署指南

## 系统架构

```
┌─────────────────────────────────────────────────────────┐
│                    Nginx (Port 80/443)                  │
│                   反向代理 + SSL 终止                     │
└────────────────┬────────────────────────────────────────┘
                 │
        ┌────────┴────────┐
        │                 │
┌───────▼──────┐  ┌──────▼────────┐
│   Frontend   │  │    Backend    │
│  (Port 3000) │  │  (Port 8000)  │
│  React + Vite│  │  NestJS + API │
└──────────────┘  └───────┬────────┘
                          │
                  ┌───────▼────────┐
                  │   PostgreSQL   │
                  │  (Port 5432)   │
                  │   数据库存储    │
                  └────────────────┘
```

## 服务组件

1. **PostgreSQL 数据库**
   - 镜像: `postgres:16-alpine`
   - 端口: 5432
   - 数据持久化: Docker Volume

2. **后端 API 服务**
   - 技术栈: NestJS + Prisma + TypeScript
   - 端口: 8000
   - 功能: RESTful API、JWT 认证、能力评分系统

3. **前端服务**
   - 技术栈: React + Vite + TypeScript
   - 端口: 3000
   - 功能: 用户界面、课程管理、IDE 工作台

4. **Nginx 反向代理**
   - 端口: 80 (HTTP), 443 (HTTPS)
   - 功能: 请求路由、SSL 终止、静态资源缓存

## 部署前准备

### 1. 服务器要求

**最低配置**:
- CPU: 2 核
- 内存: 4GB
- 硬盘: 20GB
- 操作系统: Ubuntu 20.04+ / CentOS 7+ / Debian 10+

**推荐配置**:
- CPU: 4 核
- 内存: 8GB
- 硬盘: 50GB SSD
- 操作系统: Ubuntu 22.04 LTS

### 2. 安装 Docker 和 Docker Compose

```bash
# Ubuntu/Debian
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# 安装 Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 验证安装
docker --version
docker-compose --version
```

### 3. 配置防火墙

```bash
# 开放必要端口
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw allow 22/tcp    # SSH
sudo ufw enable
```

## 快速部署

### 方式一：使用自动部署脚本（推荐）

```bash
# 1. 克隆或上传代码到服务器
cd /opt
sudo git clone <your-repo-url> futureide
cd futureide

# 2. 配置环境变量
sudo cp .env.production.example .env.production
sudo nano .env.production

# 编辑以下关键配置：
# POSTGRES_PASSWORD=your-secure-password
# JWT_SECRET=your-jwt-secret-key
# QWEN_API_KEY=your-qwen-api-key (可选)

# 3. 运行部署脚本
sudo ./deploy-full.sh
```

### 方式二：手动部署

```bash
# 1. 配置环境变量
cp .env.production.example .env.production
nano .env.production

# 2. 构建前端
npm install
npm run build

# 3. 构建后端
cd backend
npm install
npx prisma generate
npm run build
cd ..

# 4. 启动所有服务
docker-compose up -d

# 5. 查看服务状态
docker-compose ps
docker-compose logs -f
```

## 环境变量配置

### .env.production 文件说明

```bash
# 数据库配置
POSTGRES_USER=futureide              # 数据库用户名
POSTGRES_PASSWORD=your-password      # 数据库密码（必须修改）
POSTGRES_DB=futureide                # 数据库名称

# JWT 配置
JWT_SECRET=your-jwt-secret           # JWT 密钥（必须修改，至少 32 字符）
JWT_EXPIRES_IN=7d                    # Token 有效期

# 通义千问 API（可选，可在系统配置页面设置）
QWEN_API_KEY=your-qwen-api-key       # 通义千问 API 密钥
QWEN_API_BASE=https://dashscope.aliyuncs.com/api/v1

# 前端 API URL
VITE_API_URL=http://backend:8000     # 容器内部通信地址
```

### 安全建议

1. **数据库密码**: 使用强密码，至少 16 字符，包含大小写字母、数字和特殊字符
2. **JWT 密钥**: 使用随机生成的长字符串
   ```bash
   # 生成随机密钥
   openssl rand -base64 32
   ```
3. **不要提交 .env.production 到版本控制**

## SSL/HTTPS 配置

### 使用 Let's Encrypt 免费证书

```bash
# 1. 安装 Certbot
sudo apt install certbot

# 2. 获取证书
sudo certbot certonly --standalone -d your-domain.com

# 3. 证书位置
# /etc/letsencrypt/live/your-domain.com/fullchain.pem
# /etc/letsencrypt/live/your-domain.com/privkey.pem

# 4. 复制证书到项目目录
sudo mkdir -p ssl
sudo cp /etc/letsencrypt/live/your-domain.com/fullchain.pem ssl/cert.pem
sudo cp /etc/letsencrypt/live/your-domain.com/privkey.pem ssl/key.pem

# 5. 取消 nginx.conf 中 HTTPS 配置的注释

# 6. 重启 Nginx
docker-compose restart nginx
```

### 自动续期证书

```bash
# 添加 cron 任务
sudo crontab -e

# 添加以下行（每月 1 号凌晨 2 点续期）
0 2 1 * * certbot renew --quiet && docker-compose restart nginx
```

## 数据库管理

### 数据库迁移

```bash
# 查看迁移状态
docker exec futureide-backend npx prisma migrate status

# 运行迁移
docker exec futureide-backend npx prisma migrate deploy

# 重置数据库（危险操作！）
docker exec futureide-backend npx prisma migrate reset
```

### 数据库备份

```bash
# 手动备份
docker exec futureide-postgres pg_dump -U futureide futureide > backup_$(date +%Y%m%d).sql

# 自动备份（添加到 crontab）
0 2 * * * docker exec futureide-postgres pg_dump -U futureide futureide > /opt/futureide-backups/backup_$(date +\%Y\%m\%d).sql
```

### 数据库恢复

```bash
# 从备份恢复
docker exec -i futureide-postgres psql -U futureide -d futureide < backup.sql
```

### 数据库访问

```bash
# 进入数据库命令行
docker exec -it futureide-postgres psql -U futureide -d futureide

# 常用 SQL 命令
\dt              # 列出所有表
\d User          # 查看 User 表结构
SELECT * FROM "User" LIMIT 10;  # 查询用户
```

## 服务管理

### 查看服务状态

```bash
# 查看所有容器状态
docker-compose ps

# 查看服务日志
docker-compose logs -f                # 所有服务
docker-compose logs -f backend        # 仅后端
docker-compose logs -f frontend       # 仅前端
docker-compose logs -f postgres       # 仅数据库
docker-compose logs -f nginx          # 仅 Nginx
```

### 重启服务

```bash
# 重启所有服务
docker-compose restart

# 重启单个服务
docker-compose restart backend
docker-compose restart frontend
docker-compose restart nginx
```

### 停止和启动

```bash
# 停止所有服务
docker-compose down

# 启动所有服务
docker-compose up -d

# 停止并删除所有数据（危险！）
docker-compose down -v
```

### 更新应用

```bash
# 1. 拉取最新代码
cd /opt/futureide
git pull

# 2. 重新部署
sudo ./deploy-full.sh
```

## 监控和日志

### 实时监控

```bash
# 查看容器资源使用
docker stats

# 查看磁盘使用
df -h
docker system df
```

### 日志管理

```bash
# 查看最近 100 行日志
docker-compose logs --tail=100

# 查看特定时间的日志
docker-compose logs --since="2024-01-01T00:00:00"

# 导出日志
docker-compose logs > logs_$(date +%Y%m%d).txt
```

### 清理日志

```bash
# 清理 Docker 日志
sudo sh -c "truncate -s 0 /var/lib/docker/containers/*/*-json.log"

# 清理旧镜像和容器
docker system prune -a
```

## 性能优化

### 1. 数据库优化

编辑 `docker-compose.yml`，添加 PostgreSQL 配置：

```yaml
postgres:
  command:
    - "postgres"
    - "-c"
    - "max_connections=200"
    - "-c"
    - "shared_buffers=256MB"
    - "-c"
    - "effective_cache_size=1GB"
```

### 2. Nginx 缓存

在 `nginx.conf` 中添加缓存配置：

```nginx
# 静态资源缓存
location ~* \.(jpg|jpeg|png|gif|ico|css|js|woff|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### 3. 后端性能

- 启用 Redis 缓存（可选）
- 配置数据库连接池
- 启用 Gzip 压缩

## 故障排查

### 问题 1: 容器无法启动

```bash
# 查看详细错误
docker-compose logs backend
docker-compose logs postgres

# 检查端口占用
sudo netstat -tulpn | grep :8000
sudo netstat -tulpn | grep :5432
```

### 问题 2: 数据库连接失败

```bash
# 检查数据库是否就绪
docker exec futureide-postgres pg_isready -U futureide

# 检查数据库日志
docker logs futureide-postgres

# 测试连接
docker exec -it futureide-postgres psql -U futureide -d futureide
```

### 问题 3: 前端无法访问后端

```bash
# 检查网络连接
docker network ls
docker network inspect futureide_futureide-network

# 测试后端健康检查
curl http://localhost:8000/health

# 检查 Nginx 配置
docker exec futureide-nginx nginx -t
```

### 问题 4: 内存不足

```bash
# 查看内存使用
free -h
docker stats

# 限制容器内存（编辑 docker-compose.yml）
services:
  backend:
    mem_limit: 1g
  frontend:
    mem_limit: 512m
```

## 安全加固

### 1. 防火墙配置

```bash
# 只开放必要端口
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 2. 定期更新

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 更新 Docker 镜像
docker-compose pull
docker-compose up -d
```

### 3. 备份策略

- 每日自动备份数据库
- 每周备份完整系统
- 异地备份重要数据

## 扩展和升级

### 水平扩展

使用 Docker Swarm 或 Kubernetes 进行多节点部署。

### 垂直扩展

增加服务器资源（CPU、内存、硬盘）。

### 数据库扩展

- 主从复制
- 读写分离
- 分库分表

## 联系支持

如遇到问题，请查看：
- 项目文档: README.md
- 测试指南: INTEGRATION_TEST_GUIDE.md
- GitHub Issues: <your-repo-url>/issues

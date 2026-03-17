#!/bin/bash

# FutureIDE V1.7 完整部署脚本（包含后端和数据库）
# 使用方法: sudo ./deploy-full.sh

set -e

echo "=========================================="
echo "FutureIDE V1.7 完整部署脚本"
echo "包含：前端 + 后端 + PostgreSQL 数据库"
echo "=========================================="

# 检查 root 权限
if [ "$EUID" -ne 0 ]; then
    echo "错误：请使用 sudo 运行此脚本"
    exit 1
fi

# 检查 Docker 和 Docker Compose
if ! command -v docker &> /dev/null; then
    echo "错误：未安装 Docker，请先安装 Docker"
    exit 1
fi

if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "错误：未安装 Docker Compose，请先安装"
    exit 1
fi

# 设置变量
PROJECT_DIR="/opt/futureide"
BACKUP_DIR="/opt/futureide-backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo ""
echo "步骤 1/8: 检查环境变量配置"
echo "----------------------------------------"

if [ ! -f ".env.production" ]; then
    echo "警告：未找到 .env.production 文件"
    echo "正在从模板创建..."

    if [ -f ".env.production.example" ]; then
        cp .env.production.example .env.production
        echo "已创建 .env.production 文件"
        echo ""
        echo "重要：请编辑 .env.production 文件，设置以下内容："
        echo "  1. POSTGRES_PASSWORD - 数据库密码"
        echo "  2. JWT_SECRET - JWT 密钥"
        echo "  3. QWEN_API_KEY - 通义千问 API 密钥（可选）"
        echo ""
        read -p "是否现在编辑配置文件？(y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            ${EDITOR:-nano} .env.production
        else
            echo "请稍后手动编辑 .env.production 文件"
            exit 1
        fi
    else
        echo "错误：未找到 .env.production.example 模板文件"
        exit 1
    fi
fi

# 加载环境变量
export $(cat .env.production | grep -v '^#' | xargs)

echo "✓ 环境变量配置完成"

echo ""
echo "步骤 2/8: 创建备份"
echo "----------------------------------------"

# 创建备份目录
mkdir -p "$BACKUP_DIR"

# 如果已有运行的容器，备份数据
if docker ps -a | grep -q futureide-postgres; then
    echo "正在备份数据库..."
    docker exec futureide-postgres pg_dump -U ${POSTGRES_USER:-futureide} ${POSTGRES_DB:-futureide} > "$BACKUP_DIR/db_backup_$TIMESTAMP.sql" 2>/dev/null || true
    echo "✓ 数据库备份完成: $BACKUP_DIR/db_backup_$TIMESTAMP.sql"
fi

echo "✓ 备份完成"

echo ""
echo "步骤 3/8: 停止旧容器"
echo "----------------------------------------"

if docker ps | grep -q futureide; then
    echo "正在停止旧容器..."
    docker-compose down || docker compose down
    echo "✓ 旧容器已停止"
else
    echo "✓ 无运行中的容器"
fi

echo ""
echo "步骤 4/8: 构建前端"
echo "----------------------------------------"

echo "正在安装前端依赖..."
npm install

echo "正在构建前端..."
npm run build

if [ ! -d "dist" ]; then
    echo "错误：前端构建失败，未找到 dist 目录"
    exit 1
fi

echo "✓ 前端构建完成"

echo ""
echo "步骤 5/8: 构建后端"
echo "----------------------------------------"

cd backend

echo "正在安装后端依赖..."
npm install

echo "正在生成 Prisma Client..."
npx prisma generate

echo "正在构建后端..."
npm run build

if [ ! -d "dist" ]; then
    echo "错误：后端构建失败，未找到 dist 目录"
    exit 1
fi

cd ..

echo "✓ 后端构建完成"

echo ""
echo "步骤 6/8: 构建 Docker 镜像"
echo "----------------------------------------"

echo "正在构建 Docker 镜像..."
docker-compose build || docker compose build

echo "✓ Docker 镜像构建完成"

echo ""
echo "步骤 7/8: 启动服务"
echo "----------------------------------------"

echo "正在启动所有服务..."
docker-compose up -d || docker compose up -d

echo "等待服务启动..."
sleep 10

echo "✓ 服务启动完成"

echo ""
echo "步骤 8/8: 健康检查"
echo "----------------------------------------"

# 检查容器状态
echo "检查容器状态..."
docker-compose ps || docker compose ps

# 检查数据库连接
echo ""
echo "检查数据库连接..."
if docker exec futureide-postgres pg_isready -U ${POSTGRES_USER:-futureide} > /dev/null 2>&1; then
    echo "✓ 数据库连接正常"
else
    echo "✗ 数据库连接失败"
fi

# 检查后端健康
echo ""
echo "检查后端服务..."
sleep 5
if curl -f http://localhost:8000/health > /dev/null 2>&1; then
    echo "✓ 后端服务正常"
else
    echo "✗ 后端服务异常，查看日志："
    docker logs futureide-backend --tail 50
fi

# 检查前端
echo ""
echo "检查前端服务..."
if curl -f http://localhost:3000 > /dev/null 2>&1; then
    echo "✓ 前端服务正常"
else
    echo "✗ 前端服务异常，查看日志："
    docker logs futureide-frontend --tail 50
fi

# 检查 Nginx
echo ""
echo "检查 Nginx 服务..."
if curl -f http://localhost > /dev/null 2>&1; then
    echo "✓ Nginx 服务正常"
else
    echo "✗ Nginx 服务异常，查看日志："
    docker logs futureide-nginx --tail 50
fi

echo ""
echo "=========================================="
echo "部署完成！"
echo "=========================================="
echo ""
echo "服务访问地址："
echo "  前端: http://localhost 或 http://your-server-ip"
echo "  后端 API: http://localhost/api"
echo "  数据库: localhost:5432"
echo ""
echo "容器管理命令："
echo "  查看日志: docker-compose logs -f [service-name]"
echo "  重启服务: docker-compose restart [service-name]"
echo "  停止服务: docker-compose down"
echo "  查看状态: docker-compose ps"
echo ""
echo "数据库管理："
echo "  进入数据库: docker exec -it futureide-postgres psql -U ${POSTGRES_USER:-futureide} -d ${POSTGRES_DB:-futureide}"
echo "  备份数据库: docker exec futureide-postgres pg_dump -U ${POSTGRES_USER:-futureide} ${POSTGRES_DB:-futureide} > backup.sql"
echo "  恢复数据库: docker exec -i futureide-postgres psql -U ${POSTGRES_USER:-futureide} -d ${POSTGRES_DB:-futureide} < backup.sql"
echo ""
echo "后端管理："
echo "  查看后端日志: docker logs -f futureide-backend"
echo "  运行数据库迁移: docker exec futureide-backend npx prisma migrate deploy"
echo "  查看数据库状态: docker exec futureide-backend npx prisma migrate status"
echo ""
echo "备份位置: $BACKUP_DIR"
echo ""
echo "如有问题，请查看日志："
echo "  docker-compose logs -f"
echo "=========================================="

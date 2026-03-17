#!/bin/bash

# FutureIDE Backend 快速启动脚本

echo "🚀 FutureIDE Backend 启动中..."

# 检查 PostgreSQL 是否安装
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL 未安装"
    echo "请运行: brew install postgresql@16"
    exit 1
fi

# 检查 PostgreSQL 是否运行
if ! pg_isready &> /dev/null; then
    echo "⚠️  PostgreSQL 未运行，正在启动..."
    brew services start postgresql@16
    sleep 2
fi

# 检查数据库是否存在
if ! psql -lqt | cut -d \| -f 1 | grep -qw futureide; then
    echo "📦 创建数据库..."
    createdb futureide
fi

# 检查 node_modules
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖..."
    npm install
fi

# 生成 Prisma Client
echo "🔧 生成 Prisma Client..."
npm run prisma:generate

# 运行数据库迁移
echo "🗄️  运行数据库迁移..."
npm run prisma:migrate

# 初始化数据
echo "🌱 初始化数据..."
npm run prisma:seed

# 启动开发服务器
echo "✅ 启动开发服务器..."
npm run start:dev

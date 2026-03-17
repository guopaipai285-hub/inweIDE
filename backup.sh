#!/bin/bash

# FutureIDE V1.7 备份脚本

set -e

APP_DIR="/var/www/futureide"
BACKUP_ROOT="/var/backups/futureide"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="$BACKUP_ROOT/$DATE"

echo "========================================="
echo "FutureIDE 备份脚本"
echo "========================================="

# 创建备份目录
mkdir -p $BACKUP_DIR

echo "[1/4] 备份应用文件..."
tar -czf $BACKUP_DIR/app.tar.gz -C $APP_DIR \
    --exclude=node_modules \
    --exclude=dist \
    --exclude=.git \
    .

echo "[2/4] 备份配置文件..."
cp $APP_DIR/.env.local $BACKUP_DIR/
cp $APP_DIR/ecosystem.config.js $BACKUP_DIR/
cp /etc/nginx/sites-available/futureide $BACKUP_DIR/nginx.conf

echo "[3/4] 备份日志..."
if [ -f "/var/log/futureide-error.log" ]; then
    cp /var/log/futureide-error.log $BACKUP_DIR/
fi
if [ -f "/var/log/futureide-out.log" ]; then
    cp /var/log/futureide-out.log $BACKUP_DIR/
fi

echo "[4/4] 清理旧备份 (保留最近7天)..."
find $BACKUP_ROOT -type d -mtime +7 -exec rm -rf {} + 2>/dev/null || true

echo ""
echo "备份完成: $BACKUP_DIR"
echo "备份大小: $(du -sh $BACKUP_DIR | cut -f1)"
echo ""

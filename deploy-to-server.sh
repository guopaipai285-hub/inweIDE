#!/bin/bash

# FutureIDE 部署脚本
# 用途：从本地上传所有必需文件到服务器

set -e

SERVER_IP="124.223.41.158"
SERVER_USER="root"
SERVER_PATH="/var/www/futureide"

echo "========================================="
echo "FutureIDE 部署到服务器"
echo "========================================="

# 检查是否已构建
if [ ! -d "dist" ]; then
    echo "正在构建项目..."
    npm run build
fi

echo "上传文件到服务器..."

# 上传所有必需的文件和目录
scp -r dist ${SERVER_USER}@${SERVER_IP}:${SERVER_PATH}/
scp -r api ${SERVER_USER}@${SERVER_IP}:${SERVER_PATH}/
scp -r services ${SERVER_USER}@${SERVER_IP}:${SERVER_PATH}/
scp -r types ${SERVER_USER}@${SERVER_IP}:${SERVER_PATH}/
scp -r utils ${SERVER_USER}@${SERVER_IP}:${SERVER_PATH}/
scp -r components ${SERVER_USER}@${SERVER_IP}:${SERVER_PATH}/
scp -r views ${SERVER_USER}@${SERVER_IP}:${SERVER_PATH}/
scp -r public ${SERVER_USER}@${SERVER_IP}:${SERVER_PATH}/
scp package.json ${SERVER_USER}@${SERVER_IP}:${SERVER_PATH}/
scp vite.config.ts ${SERVER_USER}@${SERVER_IP}:${SERVER_PATH}/
scp tsconfig.json ${SERVER_USER}@${SERVER_IP}:${SERVER_PATH}/
scp index.html ${SERVER_USER}@${SERVER_IP}:${SERVER_PATH}/
scp *.ts ${SERVER_USER}@${SERVER_IP}:${SERVER_PATH}/ 2>/dev/null || true

echo ""
echo "文件上传完成！"
echo ""
echo "现在在服务器上执行以下命令："
echo "  ssh ${SERVER_USER}@${SERVER_IP}"
echo "  cd ${SERVER_PATH}"
echo "  npm install"
echo "  pm2 restart futureide"
echo ""

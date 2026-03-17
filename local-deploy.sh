#!/bin/bash

# FutureIDE V1.7 本地部署到服务器脚本
# 用途: 从本地机器部署到远程服务器

set -e

echo "========================================="
echo "FutureIDE V1.7 本地部署脚本"
echo "========================================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# 获取服务器信息
read -p "请输入服务器 IP 地址: " SERVER_IP
read -p "请输入 SSH 用户名 (默认 root): " SSH_USER
SSH_USER=${SSH_USER:-root}
read -p "请输入服务器应用目录 (默认 /var/www/futureide): " REMOTE_DIR
REMOTE_DIR=${REMOTE_DIR:-/var/www/futureide}

echo ""
echo -e "${GREEN}开始部署到 $SSH_USER@$SERVER_IP:$REMOTE_DIR${NC}"
echo ""

# 步骤 1: 本地构建
echo -e "${GREEN}[1/4] 本地构建项目...${NC}"
npm run build

# 步骤 2: 上传部署脚本
echo -e "${GREEN}[2/4] 上传部署脚本...${NC}"
scp deploy.sh $SSH_USER@$SERVER_IP:/tmp/futureide-deploy.sh

# 步骤 3: 在服务器上执行部署脚本
echo -e "${GREEN}[3/4] 在服务器上执行初始化...${NC}"
ssh $SSH_USER@$SERVER_IP "chmod +x /tmp/futureide-deploy.sh && sudo /tmp/futureide-deploy.sh"

# 步骤 4: 上传项目文件
echo -e "${GREEN}[4/4] 上传项目文件...${NC}"
ssh $SSH_USER@$SERVER_IP "sudo mkdir -p $REMOTE_DIR"

# 上传必要文件
scp -r dist/ $SSH_USER@$SERVER_IP:/tmp/futureide-dist/
scp -r api/ $SSH_USER@$SERVER_IP:/tmp/futureide-api/
scp package.json $SSH_USER@$SERVER_IP:/tmp/futureide-package.json
scp vite.config.ts $SSH_USER@$SERVER_IP:/tmp/futureide-vite.config.ts
scp tsconfig.json $SSH_USER@$SERVER_IP:/tmp/futureide-tsconfig.json

# 移动到目标目录
ssh $SSH_USER@$SERVER_IP << 'ENDSSH'
sudo mv /tmp/futureide-dist/* /var/www/futureide/dist/
sudo mv /tmp/futureide-api/* /var/www/futureide/api/
sudo mv /tmp/futureide-package.json /var/www/futureide/package.json
sudo mv /tmp/futureide-vite.config.ts /var/www/futureide/vite.config.ts
sudo mv /tmp/futureide-tsconfig.json /var/www/futureide/tsconfig.json
cd /var/www/futureide
sudo npm install --production
ENDSSH

echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}部署完成!${NC}"
echo -e "${GREEN}=========================================${NC}"
echo ""
echo -e "${YELLOW}下一步操作:${NC}"
echo ""
echo -e "1. SSH 登录服务器配置 API Keys"
echo -e "   ${YELLOW}ssh $SSH_USER@$SERVER_IP${NC}"
echo -e "   ${YELLOW}sudo nano $REMOTE_DIR/.env.local${NC}"
echo ""
echo -e "2. 启动应用"
echo -e "   ${YELLOW}cd $REMOTE_DIR${NC}"
echo -e "   ${YELLOW}sudo pm2 start ecosystem.config.js${NC}"
echo -e "   ${YELLOW}sudo pm2 save && sudo pm2 startup${NC}"
echo ""
echo -e "3. 访问应用"
echo -e "   ${YELLOW}http://$SERVER_IP${NC}"
echo ""

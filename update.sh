#!/bin/bash

# FutureIDE V1.7 更新部署脚本
# 用途: 快速更新已部署的应用

set -e

echo "========================================="
echo "FutureIDE V1.7 更新脚本"
echo "========================================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

APP_DIR="/var/www/futureide"

# 检查应用目录是否存在
if [ ! -d "$APP_DIR" ]; then
    echo -e "${RED}错误: 应用目录 $APP_DIR 不存在${NC}"
    echo -e "${YELLOW}请先运行 deploy.sh 进行初始部署${NC}"
    exit 1
fi

cd $APP_DIR

# 备份当前版本
echo -e "${GREEN}[1/5] 备份当前版本...${NC}"
BACKUP_DIR="$APP_DIR/backups/$(date +%Y%m%d_%H%M%S)"
mkdir -p $BACKUP_DIR
cp -r dist $BACKUP_DIR/ 2>/dev/null || true
echo -e "${GREEN}备份完成: $BACKUP_DIR${NC}"

# 拉取最新代码 (如果使用 Git)
if [ -d ".git" ]; then
    echo -e "${GREEN}[2/5] 拉取最新代码...${NC}"
    git pull
else
    echo -e "${YELLOW}[2/5] 跳过 (非 Git 仓库)${NC}"
fi

# 安装依赖
echo -e "${GREEN}[3/5] 安装依赖...${NC}"
npm install --production

# 构建项目
echo -e "${GREEN}[4/5] 构建项目...${NC}"
npm run build

# 重启应用
echo -e "${GREEN}[5/5] 重启应用...${NC}"
pm2 restart futureide

echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}更新完成!${NC}"
echo -e "${GREEN}=========================================${NC}"
echo ""
echo -e "查看应用状态: ${YELLOW}pm2 status${NC}"
echo -e "查看应用日志: ${YELLOW}pm2 logs futureide${NC}"
echo ""

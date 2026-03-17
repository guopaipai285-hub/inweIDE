#!/bin/bash

# FutureIDE V1.7 快速部署脚本
# 用途: 本地修改后快速部署到服务器

set -e

echo "========================================="
echo "FutureIDE 快速部署"
echo "========================================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# 配置（首次使用请修改）
SERVER_IP="你的服务器IP"
SERVER_USER="root"
REMOTE_DIR="/var/www/futureide"

# 检查配置
if [ "$SERVER_IP" = "你的服务器IP" ]; then
    echo -e "${RED}错误: 请先编辑脚本配置服务器信息${NC}"
    echo "编辑 quick-deploy.sh，修改 SERVER_IP 和 SERVER_USER"
    exit 1
fi

echo -e "${GREEN}[1/5] 构建项目...${NC}"
npm run build

echo -e "${GREEN}[2/5] 备份服务器当前版本...${NC}"
ssh $SERVER_USER@$SERVER_IP "cd $REMOTE_DIR && mkdir -p backups && tar -czf backups/backup_\$(date +%Y%m%d_%H%M%S).tar.gz dist/ 2>/dev/null || true"

echo -e "${GREEN}[3/5] 上传新版本...${NC}"
rsync -avz --delete dist/ $SERVER_USER@$SERVER_IP:$REMOTE_DIR/dist/

echo -e "${GREEN}[4/5] 重启应用...${NC}"
ssh $SERVER_USER@$SERVER_IP "pm2 restart futureide"

echo -e "${GREEN}[5/5] 验证部署...${NC}"
sleep 2
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://$SERVER_IP)

if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✓ 部署成功！应用运行正常 (HTTP $HTTP_CODE)${NC}"
else
    echo -e "${RED}✗ 部署可能有问题 (HTTP $HTTP_CODE)${NC}"
    echo -e "${YELLOW}请检查日志: ssh $SERVER_USER@$SERVER_IP 'pm2 logs futureide'${NC}"
fi

echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}部署完成！${NC}"
echo -e "${GREEN}=========================================${NC}"
echo ""
echo -e "访问地址: ${YELLOW}http://$SERVER_IP${NC}"
echo -e "查看日志: ${YELLOW}ssh $SERVER_USER@$SERVER_IP 'pm2 logs futureide'${NC}"
echo ""

#!/bin/bash

# FutureIDE V1.7 部署检查脚本

echo "========================================="
echo "FutureIDE V1.7 部署检查"
echo "========================================="
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

check_command() {
    if command -v $1 &> /dev/null; then
        echo -e "${GREEN}✓${NC} $1 已安装: $(command -v $1)"
        return 0
    else
        echo -e "${RED}✗${NC} $1 未安装"
        return 1
    fi
}

check_port() {
    if sudo netstat -tulpn | grep -q ":$1 "; then
        echo -e "${GREEN}✓${NC} 端口 $1 已开放"
        return 0
    else
        echo -e "${YELLOW}!${NC} 端口 $1 未监听"
        return 1
    fi
}

check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} 文件存在: $1"
        return 0
    else
        echo -e "${RED}✗${NC} 文件不存在: $1"
        return 1
    fi
}

check_dir() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} 目录存在: $1"
        return 0
    else
        echo -e "${RED}✗${NC} 目录不存在: $1"
        return 1
    fi
}

echo "1. 检查系统环境"
echo "-------------------"
check_command node
check_command npm
check_command nginx
check_command pm2
echo ""

echo "2. 检查应用目录"
echo "-------------------"
APP_DIR="/var/www/futureide"
check_dir "$APP_DIR"
check_dir "$APP_DIR/dist"
check_dir "$APP_DIR/api"
check_file "$APP_DIR/package.json"
check_file "$APP_DIR/.env.local"
check_file "$APP_DIR/ecosystem.config.js"
echo ""

echo "3. 检查配置文件"
echo "-------------------"
check_file "/etc/nginx/sites-available/futureide"
check_file "/etc/nginx/sites-enabled/futureide"
echo ""

echo "4. 检查服务状态"
echo "-------------------"
if systemctl is-active --quiet nginx; then
    echo -e "${GREEN}✓${NC} Nginx 运行中"
else
    echo -e "${RED}✗${NC} Nginx 未运行"
fi

if pm2 list | grep -q "futureide"; then
    echo -e "${GREEN}✓${NC} PM2 应用已注册"
    pm2 list | grep futureide
else
    echo -e "${RED}✗${NC} PM2 应用未注册"
fi
echo ""

echo "5. 检查端口"
echo "-------------------"
check_port 80
check_port 443
check_port 3000
echo ""

echo "6. 检查环境变量"
echo "-------------------"
if [ -f "$APP_DIR/.env.local" ]; then
    if grep -q "GEMINI_API_KEY=YOUR_" "$APP_DIR/.env.local" || grep -q "PLACEHOLDER" "$APP_DIR/.env.local"; then
        echo -e "${YELLOW}!${NC} API Keys 未配置（仍为占位符）"
    else
        echo -e "${GREEN}✓${NC} API Keys 已配置"
    fi
else
    echo -e "${RED}✗${NC} .env.local 文件不存在"
fi
echo ""

echo "7. 测试应用访问"
echo "-------------------"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 2>/dev/null)
if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✓${NC} 应用响应正常 (HTTP $HTTP_CODE)"
else
    echo -e "${RED}✗${NC} 应用响应异常 (HTTP $HTTP_CODE)"
fi
echo ""

echo "========================================="
echo "检查完成"
echo "========================================="

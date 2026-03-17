#!/bin/bash

# FutureIDE V1.7 一键部署脚本
# 用途: 在腾讯云服务器上快速部署应用

set -e

echo "========================================="
echo "FutureIDE V1.7 部署脚本"
echo "========================================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 配置变量
APP_NAME="futureide"
APP_DIR="/var/www/futureide"
NGINX_CONFIG="/etc/nginx/sites-available/futureide"
NODE_VERSION="20"

# 检查是否为 root 用户
if [ "$EUID" -ne 0 ]; then
    echo -e "${RED}请使用 root 用户或 sudo 运行此脚本${NC}"
    exit 1
fi

# 步骤 1: 更新系统
echo -e "${GREEN}[1/8] 更新系统...${NC}"
apt update && apt upgrade -y

# 步骤 2: 安装 Node.js
echo -e "${GREEN}[2/8] 安装 Node.js ${NODE_VERSION}...${NC}"
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | bash -
    apt install -y nodejs
    echo -e "${GREEN}Node.js 安装完成: $(node -v)${NC}"
else
    echo -e "${YELLOW}Node.js 已安装: $(node -v)${NC}"
fi

# 步骤 3: 安装 Nginx
echo -e "${GREEN}[3/8] 安装 Nginx...${NC}"
if ! command -v nginx &> /dev/null; then
    apt install -y nginx
    systemctl enable nginx
    echo -e "${GREEN}Nginx 安装完成${NC}"
else
    echo -e "${YELLOW}Nginx 已安装${NC}"
fi

# 步骤 4: 安装 PM2
echo -e "${GREEN}[4/8] 安装 PM2...${NC}"
if ! command -v pm2 &> /dev/null; then
    npm install -g pm2
    echo -e "${GREEN}PM2 安装完成${NC}"
else
    echo -e "${YELLOW}PM2 已安装${NC}"
fi

# 步骤 5: 创建应用目录
echo -e "${GREEN}[5/8] 创建应用目录...${NC}"
mkdir -p $APP_DIR
cd $APP_DIR

# 步骤 6: 配置环境变量
echo -e "${GREEN}[6/8] 配置环境变量...${NC}"
if [ ! -f "$APP_DIR/.env.local" ]; then
    cat > $APP_DIR/.env.local << 'EOF'
# 服务端 API 密钥（不会暴露到客户端）
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
QWEN_API_KEY=YOUR_QWEN_API_KEY
QWEN_API_BASE=https://dashscope.aliyuncs.com/api/v1

# 后端 API URL
VITE_API_URL=http://localhost:8000
EOF
    echo -e "${YELLOW}请编辑 $APP_DIR/.env.local 填入正确的 API Keys${NC}"
    echo -e "${YELLOW}编辑命令: nano $APP_DIR/.env.local${NC}"
else
    echo -e "${YELLOW}.env.local 已存在${NC}"
fi

# 步骤 7: 创建 PM2 配置
echo -e "${GREEN}[7/8] 创建 PM2 配置...${NC}"
cat > $APP_DIR/ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'futureide',
    script: 'npm',
    args: 'run preview',
    cwd: '/var/www/futureide',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: '/var/log/futureide-error.log',
    out_file: '/var/log/futureide-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
  }]
}
EOF

# 步骤 8: 配置 Nginx
echo -e "${GREEN}[8/8] 配置 Nginx...${NC}"
read -p "请输入域名 (直接回车使用 _ 表示任意域名): " DOMAIN
DOMAIN=${DOMAIN:-_}

cat > $NGINX_CONFIG << EOF
server {
    listen 80;
    server_name $DOMAIN;

    # 日志
    access_log /var/log/nginx/futureide_access.log;
    error_log /var/log/nginx/futureide_error.log;

    # 客户端上传大小限制
    client_max_body_size 50M;

    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/json application/xml;

    # 代理到 Node.js 应用
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;

        # 超时设置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # 静态资源缓存
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
        proxy_pass http://localhost:3000;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
EOF

# 启用 Nginx 配置
ln -sf $NGINX_CONFIG /etc/nginx/sites-enabled/futureide
nginx -t && systemctl restart nginx

# 配置防火墙
echo -e "${GREEN}配置防火墙...${NC}"
if command -v ufw &> /dev/null; then
    ufw allow 80/tcp
    ufw allow 443/tcp
    ufw allow 22/tcp
    echo -e "${YELLOW}防火墙规则已添加 (需要手动启用: ufw enable)${NC}"
fi

echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}部署脚本执行完成!${NC}"
echo -e "${GREEN}=========================================${NC}"
echo ""
echo -e "${YELLOW}下一步操作:${NC}"
echo -e "1. 上传项目文件到 $APP_DIR"
echo -e "   ${YELLOW}scp -r dist/ package.json vite.config.ts api/ root@<服务器IP>:$APP_DIR/${NC}"
echo ""
echo -e "2. 安装依赖并构建"
echo -e "   ${YELLOW}cd $APP_DIR && npm install && npm run build${NC}"
echo ""
echo -e "3. 配置 API Keys"
echo -e "   ${YELLOW}nano $APP_DIR/.env.local${NC}"
echo ""
echo -e "4. 启动应用"
echo -e "   ${YELLOW}pm2 start $APP_DIR/ecosystem.config.js${NC}"
echo -e "   ${YELLOW}pm2 save && pm2 startup${NC}"
echo ""
echo -e "5. 访问应用"
echo -e "   ${YELLOW}http://$(curl -s ifconfig.me)${NC}"
echo ""

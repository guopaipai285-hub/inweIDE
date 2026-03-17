# FutureIDE V1.7 部署说明

## 🎯 快速开始

### 最简单的方式：一键部署

```bash
chmod +x local-deploy.sh
./local-deploy.sh
```

按提示输入服务器信息，脚本会自动完成所有部署步骤。

## 📦 项目结构

```
futureide_V1.7/
├── dist/                    # 构建产物
├── api/                     # API 路由
├── components/              # React 组件
├── views/                   # 页面视图
├── plan/                    # 部署文档
│   ├── 2026-03-13-腾讯云部署方案.md
│   ├── 2026-03-13-快速部署指南.md
│   ├── 2026-03-13-部署文件说明.md
│   └── 2026-03-13-部署总结.md
├── deploy.sh               # 服务器初始化脚本
├── local-deploy.sh         # 本地自动化部署脚本
├── update.sh               # 应用更新脚本
├── backup.sh               # 备份脚本
├── healthcheck.sh          # 健康检查脚本
├── check-deployment.sh     # 部署检查脚本
├── Dockerfile              # Docker 镜像构建
├── docker-compose.yml      # Docker Compose 配置
├── DEPLOY_QUICK_REF.md     # 快速参考手册
└── README_DEPLOY.md        # 本文件
```

## 🚀 三种部署方式

### 方式一：自动化部署（推荐）

**适合**: 首次部署，从本地直接部署到服务器

```bash
./local-deploy.sh
```

### 方式二：手动部署

**适合**: 需要自定义配置的场景

```bash
# 1. 服务器初始化
scp deploy.sh root@服务器IP:/root/
ssh root@服务器IP "chmod +x deploy.sh && sudo ./deploy.sh"

# 2. 上传项目
npm run build
scp -r dist/ api/ package.json vite.config.ts root@服务器IP:/var/www/futureide/

# 3. 配置启动
ssh root@服务器IP
cd /var/www/futureide
npm install --production
nano .env.local  # 填写 API Keys
pm2 start ecosystem.config.js
pm2 save && pm2 startup
```

### 方式三：Docker 部署

**适合**: 容器化部署场景

```bash
# 配置环境变量
cp .env.local .env
nano .env

# 启动
docker-compose up -d
```

## 📋 部署前准备

### 必需项

- [x] Node.js 20+ 已安装（本地）
- [ ] 腾讯云服务器（2核2G 以上）
- [ ] 服务器安全组已开放 22, 80, 443 端口
- [ ] Gemini API Key
- [ ] Qwen API Key

### 可选项

- [ ] 域名（已备案）
- [ ] SSL 证书

## 🔑 获取 API Keys

### Gemini API Key
1. 访问: https://makersuite.google.com/app/apikey
2. 登录 Google 账号
3. 创建 API Key

### Qwen API Key
1. 访问: https://dashscope.console.aliyun.com/
2. 登录阿里云账号
3. 创建 API Key

## 📖 详细文档

| 文档 | 说明 |
|------|------|
| [腾讯云部署方案](./plan/2026-03-13-腾讯云部署方案.md) | 完整的部署架构和步骤 |
| [快速部署指南](./plan/2026-03-13-快速部署指南.md) | 分步骤操作指南 |
| [部署文件说明](./plan/2026-03-13-部署文件说明.md) | 所有脚本和配置文件说明 |
| [部署总结](./plan/2026-03-13-部署总结.md) | 部署工作总结 |
| [快速参考](./DEPLOY_QUICK_REF.md) | 常用命令速查 |

## 🛠️ 部署后操作

### 1. 检查部署状态

```bash
# 在服务器上执行
./check-deployment.sh
```

### 2. 查看应用状态

```bash
pm2 status
pm2 logs futureide
```

### 3. 测试访问

```bash
# 本地测试
curl http://localhost:3000

# 浏览器访问
http://你的服务器IP
```

### 4. 配置 HTTPS（推荐）

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d 你的域名.com
```

## 🔄 日常维护

### 更新应用

```bash
# 在服务器上执行
cd /var/www/futureide
./update.sh
```

### 备份数据

```bash
sudo ./backup.sh
```

### 查看日志

```bash
pm2 logs futureide
sudo tail -f /var/log/nginx/futureide_access.log
```

### 重启服务

```bash
pm2 restart futureide
sudo systemctl restart nginx
```

## 🐛 故障排查

### 应用无法启动

```bash
pm2 logs futureide --err --lines 50
sudo netstat -tulpn | grep 3000
```

### 502 错误

```bash
pm2 status
curl http://localhost:3000
sudo nginx -t
```

### API 调用失败

```bash
cat /var/www/futureide/.env.local
pm2 logs futureide | grep -i error
```

## 📊 监控建议

### 设置定时备份

```bash
sudo crontab -e
# 添加: 每天凌晨2点备份
0 2 * * * /var/www/futureide/backup.sh
```

### 设置健康检查

```bash
sudo crontab -e
# 添加: 每5分钟检查一次
*/5 * * * * /var/www/futureide/healthcheck.sh || pm2 restart futureide
```

## 💰 成本参考

- **基础配置**: 2核2G 服务器 - 约 50元/月
- **进阶配置**: 2核4G + CDN - 约 130元/月

## 📞 获取帮助

遇到问题时:

1. 查看日志: `pm2 logs futureide`
2. 检查状态: `pm2 status`
3. 运行检查: `./check-deployment.sh`
4. 查看文档: `plan/` 目录

## ✅ 部署成功标志

- [ ] `pm2 status` 显示 `online`
- [ ] `curl http://localhost:3000` 返回 200
- [ ] 浏览器可以访问应用
- [ ] API 功能正常工作

---

**祝部署顺利！** 🎉

如有问题，请查看 `plan/` 目录下的详细文档。

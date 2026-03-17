# FutureIDE V1.7 快速参考

## 🚀 一键部署

```bash
chmod +x local-deploy.sh && ./local-deploy.sh
```

## 📋 常用命令

### PM2 管理
```bash
pm2 status                    # 查看状态
pm2 logs futureide           # 查看日志
pm2 restart futureide        # 重启
pm2 stop futureide           # 停止
pm2 delete futureide         # 删除
```

### Nginx 管理
```bash
sudo systemctl status nginx   # 状态
sudo systemctl restart nginx  # 重启
sudo nginx -t                 # 测试配置
```

### 应用更新
```bash
cd /var/www/futureide && ./update.sh
```

### 备份
```bash
sudo ./backup.sh
```

### 健康检查
```bash
./healthcheck.sh
```

### 部署检查
```bash
sudo ./check-deployment.sh
```

## 🔧 配置文件位置

| 文件 | 路径 |
|------|------|
| 应用目录 | `/var/www/futureide` |
| 环境变量 | `/var/www/futureide/.env.local` |
| PM2 配置 | `/var/www/futureide/ecosystem.config.js` |
| Nginx 配置 | `/etc/nginx/sites-available/futureide` |
| 应用日志 | `/var/log/futureide-*.log` |
| Nginx 日志 | `/var/log/nginx/futureide_*.log` |
| 备份目录 | `/var/backups/futureide/` |

## 🌐 访问地址

- **本地测试**: http://localhost:3000
- **外网访问**: http://你的服务器IP
- **域名访问**: http://你的域名.com

## 🔑 API Keys 配置

编辑 `/var/www/futureide/.env.local`:

```env
GEMINI_API_KEY=你的密钥
QWEN_API_KEY=你的密钥
```

获取地址:
- Gemini: https://makersuite.google.com/app/apikey
- Qwen: https://dashscope.console.aliyun.com/

## 🐛 快速故障排查

### 应用无法启动
```bash
pm2 logs futureide --err --lines 50
```

### 502 错误
```bash
pm2 status
curl http://localhost:3000
```

### API 错误
```bash
cat /var/www/futureide/.env.local
pm2 logs futureide | grep -i error
```

### 端口占用
```bash
sudo netstat -tulpn | grep 3000
```

## 📊 监控命令

```bash
# 实时监控
pm2 monit

# 查看详情
pm2 show futureide

# 系统资源
htop
free -h
df -h
```

## 🔒 安全端口

需要开放的端口:
- 22 (SSH)
- 80 (HTTP)
- 443 (HTTPS)

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

## 📈 性能优化

### 增加 PM2 实例
编辑 `ecosystem.config.js`:
```javascript
instances: 2,  // 改为 2 或更多
```

### 增加内存限制
```javascript
max_memory_restart: '2G',  // 改为 2G
```

### 配置 HTTPS
```bash
sudo certbot --nginx -d 你的域名.com
```

## 🔄 更新流程

### 本地更新
```bash
# 本地构建
npm run build

# 上传
scp -r dist/* root@服务器IP:/var/www/futureide/dist/

# 重启
ssh root@服务器IP "pm2 restart futureide"
```

### 服务器更新
```bash
cd /var/www/futureide
./update.sh
```

## 💾 备份恢复

### 执行备份
```bash
sudo ./backup.sh
```

### 查看备份
```bash
ls -lh /var/backups/futureide/
```

### 恢复备份
```bash
cd /var/www/futureide
tar -xzf /var/backups/futureide/日期时间/app.tar.gz
npm install --production
pm2 restart futureide
```

## 📞 紧急联系

遇到问题时:
1. 查看日志: `pm2 logs futureide`
2. 检查状态: `pm2 status`
3. 测试访问: `curl http://localhost:3000`
4. 查看文档: `plan/` 目录下的 Markdown 文件

## 📚 完整文档

- [详细部署方案](./plan/2026-03-13-腾讯云部署方案.md)
- [快速部署指南](./plan/2026-03-13-快速部署指南.md)
- [部署文件说明](./plan/2026-03-13-部署文件说明.md)
- [部署总结](./plan/2026-03-13-部署总结.md)

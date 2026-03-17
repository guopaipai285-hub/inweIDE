# FutureIDE V1.7 - 部署检查清单

## 部署前检查 ✓

### 服务器环境
- [ ] 服务器配置满足最低要求（2核4GB）
- [ ] 已安装 Docker（版本 20.10+）
- [ ] 已安装 Docker Compose（版本 2.0+）
- [ ] 防火墙已配置（开放 80, 443, 22 端口）
- [ ] 有足够的磁盘空间（至少 20GB）

### 代码准备
- [ ] 代码已上传到服务器 `/opt/futureide`
- [ ] 所有文件权限正确
- [ ] `.env.production` 文件已创建并配置
- [ ] `deploy-full.sh` 有执行权限

### 环境变量配置
- [ ] `POSTGRES_PASSWORD` 已设置强密码
- [ ] `JWT_SECRET` 已设置随机密钥（至少 32 字符）
- [ ] `QWEN_API_KEY` 已配置（可选）
- [ ] 所有敏感信息未提交到版本控制

## 部署步骤 ✓

### 1. 初始部署
```bash
cd /opt/futureide
sudo ./deploy-full.sh
```

- [ ] 脚本执行无错误
- [ ] 所有容器成功启动
- [ ] 数据库迁移成功
- [ ] 健康检查通过

### 2. 服务验证
- [ ] PostgreSQL 容器运行中
- [ ] Backend 容器运行中
- [ ] Frontend 容器运行中
- [ ] Nginx 容器运行中

### 3. 功能测试
- [ ] 访问 `http://your-server-ip` 显示前端页面
- [ ] 访问 `http://your-server-ip/api/health` 返回 OK
- [ ] 用户注册功能正常
- [ ] 用户登录功能正常
- [ ] 课程浏览功能正常

## 部署后配置 ✓

### SSL/HTTPS（推荐）
- [ ] 已获取 SSL 证书（Let's Encrypt 或其他）
- [ ] 证书已复制到 `ssl/` 目录
- [ ] `nginx.conf` 中 HTTPS 配置已启用
- [ ] Nginx 已重启
- [ ] HTTPS 访问正常

### 数据库备份
- [ ] 已配置自动备份脚本
- [ ] 已添加 cron 任务
- [ ] 备份目录已创建 `/opt/futureide-backups`
- [ ] 测试备份和恢复流程

### 监控和日志
- [ ] 已配置日志轮转
- [ ] 已设置磁盘空间监控
- [ ] 已配置服务健康检查
- [ ] 已设置告警通知（可选）

## 安全检查 ✓

### 访问控制
- [ ] 数据库端口未对外开放
- [ ] 后端 API 端口未对外开放（仅通过 Nginx）
- [ ] SSH 密钥登录已配置
- [ ] 已禁用 root 密码登录

### 密码和密钥
- [ ] 所有默认密码已修改
- [ ] JWT 密钥足够复杂
- [ ] 数据库密码足够强
- [ ] `.env.production` 文件权限正确（600）

### 防火墙
- [ ] UFW 或 iptables 已启用
- [ ] 只开放必要端口（80, 443, 22）
- [ ] 已配置 fail2ban（可选）

## 性能优化 ✓

### 数据库
- [ ] PostgreSQL 参数已优化
- [ ] 已创建必要的索引
- [ ] 已配置连接池

### 缓存
- [ ] Nginx 静态资源缓存已启用
- [ ] Gzip 压缩已启用
- [ ] Redis 缓存已配置（可选）

### 资源限制
- [ ] 容器内存限制已设置
- [ ] 容器 CPU 限制已设置（可选）

## 运维准备 ✓

### 文档
- [ ] 已阅读 DEPLOYMENT_GUIDE.md
- [ ] 已阅读 INTEGRATION_TEST_GUIDE.md
- [ ] 已记录服务器信息和密码（安全存储）

### 备份和恢复
- [ ] 已测试数据库备份
- [ ] 已测试数据库恢复
- [ ] 已制定灾难恢复计划

### 更新流程
- [ ] 已了解更新步骤
- [ ] 已测试回滚流程
- [ ] 已制定维护窗口计划

## 常用命令速查 📝

### 查看服务状态
```bash
docker-compose ps
docker-compose logs -f
docker stats
```

### 重启服务
```bash
docker-compose restart backend
docker-compose restart frontend
docker-compose restart nginx
```

### 数据库操作
```bash
# 备份
docker exec futureide-postgres pg_dump -U futureide futureide > backup.sql

# 恢复
docker exec -i futureide-postgres psql -U futureide -d futureide < backup.sql

# 进入数据库
docker exec -it futureide-postgres psql -U futureide -d futureide
```

### 查看日志
```bash
# 后端日志
docker logs -f futureide-backend

# 前端日志
docker logs -f futureide-frontend

# 数据库日志
docker logs -f futureide-postgres

# Nginx 日志
docker logs -f futureide-nginx
```

### 更新应用
```bash
cd /opt/futureide
git pull
sudo ./deploy-full.sh
```

## 故障排查 🔧

### 容器无法启动
1. 查看日志: `docker-compose logs [service-name]`
2. 检查端口占用: `sudo netstat -tulpn | grep [port]`
3. 检查磁盘空间: `df -h`
4. 检查内存: `free -h`

### 数据库连接失败
1. 检查数据库状态: `docker exec futureide-postgres pg_isready`
2. 查看数据库日志: `docker logs futureide-postgres`
3. 检查环境变量: `cat .env.production`
4. 测试连接: `docker exec -it futureide-postgres psql -U futureide`

### 前端无法访问
1. 检查 Nginx 状态: `docker ps | grep nginx`
2. 测试 Nginx 配置: `docker exec futureide-nginx nginx -t`
3. 查看 Nginx 日志: `docker logs futureide-nginx`
4. 检查防火墙: `sudo ufw status`

### 后端 API 错误
1. 查看后端日志: `docker logs -f futureide-backend`
2. 检查数据库连接: `docker exec futureide-backend npx prisma migrate status`
3. 测试健康检查: `curl http://localhost:8000/health`
4. 检查环境变量: `docker exec futureide-backend env | grep DATABASE_URL`

## 联系支持 📞

如遇到无法解决的问题：
1. 收集日志: `docker-compose logs > logs.txt`
2. 记录错误信息
3. 提供服务器配置信息
4. 联系技术支持或提交 GitHub Issue

---

**部署完成日期**: _______________
**部署人员**: _______________
**服务器 IP**: _______________
**域名**: _______________
**备注**: _______________

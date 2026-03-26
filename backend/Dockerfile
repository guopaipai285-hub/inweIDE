# 后端 Dockerfile
FROM node:20-alpine

# 安装必要的系统依赖
RUN apk add --no-cache curl

# 设置工作目录
WORKDIR /app

# 复制 package 文件和 Prisma 配置
COPY package*.json ./
COPY prisma ./prisma/
COPY prisma.config.ts ./

# 安装所有依赖（构建阶段需要 devDependencies）
RUN npm ci

# 生成 Prisma Client
RUN npx prisma generate

# 复制源代码
COPY . .

# 构建应用
RUN npm run build

# 移除 devDependencies，减小镜像体积
RUN npm prune --production

# 使用非 root 用户运行
USER node

# 暴露端口
EXPOSE 8000

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD curl -f http://localhost:8000/health || exit 1

# 启动命令（先运行迁移，再启动服务）
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]

FROM node:20-alpine

# 设置工作目录
WORKDIR /app

# 复制 package 文件
COPY package*.json ./

# 安装所有依赖（构建阶段需要 vite 等 devDependencies）
RUN npm ci

# 复制项目文件
COPY . .

# 构建项目
RUN npm run build

# 安装轻量静态文件服务器，然后移除 node_modules 减小体积
RUN npm install -g serve && rm -rf node_modules

# 使用非 root 用户运行
USER node

# 暴露端口
EXPOSE 3000

# 设置环境变量
ENV NODE_ENV=production

# 使用 serve 提供静态文件服务
CMD ["serve", "-s", "dist", "-l", "3000"]

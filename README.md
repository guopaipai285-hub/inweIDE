<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

FutureIDE V1.7 - 基于 React + TypeScript + Vite 的 STEAM 教育平台

View your app in AI Studio: https://ai.studio/apps/drive/1i6tUs3noQ_IGz3SNo9hTSF9o99pEGDA8

## Git 协作规则

本项目要求通过分支开发，不允许直接在 `main` 分支上进行功能修改并推送。

- 开发前先从最新 `main` 创建功能分支
- 所有修改先提交到自己的分支
- 自测确认无误后，再通过 Pull Request 合并到 `main`
- 不要对 `main` 使用直接推送或强制推送

详细规范见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## Run Locally

**Prerequisites:**  Node.js 18+

1. Install dependencies:
   ```bash
   npm install
   ```

2. (可选) 配置环境变量：
   ```bash
   cp .env.local.example .env.local
   # 编辑 .env.local 设置通义千问 API Key
   ```

3. Run the app:
   ```bash
   npm run dev
   ```

4. 访问 http://localhost:3000

## 管理员首次配置

首次启动应用后，需要配置通义千问 API 才能使用 AI 功能：

1. **管理员登录**
   - 在登录页面选择"系统管理员"
   - 用户名：`狮子乖乖`
   - 默认密码：`admin123`

2. **配置 API Key**
   - 登录后，在侧边栏点击"系统配置"
   - 输入通义千问 API Key（从 [阿里云百炼平台](https://dashscope.console.aliyun.com/) 获取）
   - 点击"测试连接"验证配置
   - 点击"保存配置"

3. **开始使用**
   - 配置完成后，所有 AI 功能（IDE 聊天、课程助手）即可正常使用
   - 学生和教师无需配置，直接注册使用即可

## 功能特性

- 🎓 多角色系统（学生/教师/管理员）
- 📚 课程创建与管理
- 💻 在线 IDE 环境
- 🤖 AI 辅助功能（通义千问多模态大模型）
- 🔧 可视化系统配置管理
- 📊 学习进度跟踪

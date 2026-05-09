## 项目简介

使用 `create-next-app` 初始化的 Next.js 应用，采用 App Router 与 TypeScript，未启用 ESLint 与 Tailwind。已预装：

- `@supabase/supabase-js`
- `@google/generative-ai`

## 项目结构（主要文件）

```
.
├─ app/                # App Router 入口
│  ├─ layout.tsx       # 根布局
│  ├─ page.tsx         # 首页页面
│  ├─ globals.css      # 全局样式
│  └─ page.module.css  # 首页样式
├─ public/             # 静态资源
├─ next.config.ts      # Next.js 配置
├─ package.json        # 项目依赖与脚本
├─ tsconfig.json       # TypeScript 配置
├─ Dockerfile          # 多阶段构建镜像
└─ docker-compose.yml  # 一键启动编排
```

## 本地开发

```bash
npm install
npm run dev
# 访问 http://localhost:3000
```

主要页面入口：`app/page.tsx`，保存后热更新。

## 生产构建

```bash
npm run build
npm run start  # 默认 3000 端口
```

## Docker 一键启动

项目已包含多阶段构建的 Dockerfile 与 docker-compose：

```bash
docker compose up --build
```

服务将暴露在 `http://localhost:3000`。

## 配置

- 环境变量：在 `.env.local`（开发）或容器环境变量中配置 Supabase、Google Generative AI 等密钥。
- 自定义 Next.js 配置：见 `next.config.ts`。



## 项目简介

使用 `create-next-app` 初始化的 Next.js 应用，采用 App Router 与 TypeScript，未启用 ESLint 与 Tailwind。已预装：

- `@supabase/supabase-js`
- `@google/generative-ai`
- `@sentry/nextjs` (错误监控)
- `web-vitals` (性能监控)
- `pino` (结构化日志)

## 项目结构（主要文件）

```
.
├─ app/                      # App Router 入口
│  ├─ layout.tsx             # 根布局
│  ├─ page.tsx               # 首页页面
│  ├─ globals.css            # 全局样式
│  ├─ page.module.css        # 首页样式
│  ├─ web-vitals.ts          # Web Vitals 性能监控
│  └─ web-vitals-reporter.tsx # Web Vitals 报告组件
├─ lib/
│  └─ logger.ts              # 结构化日志工具
├─ public/                   # 静态资源
├─ sentry.client.config.ts   # Sentry 客户端配置
├─ sentry.server.config.ts   # Sentry 服务端配置
├─ sentry.edge.config.ts     # Sentry Edge 配置
├─ instrumentation.ts        # Sentry 监控入口
├─ next.config.ts            # Next.js 配置
├─ package.json              # 项目依赖与脚本
├─ tsconfig.json             # TypeScript 配置
├─ Dockerfile                # 生产环境镜像
├─ Dockerfile.dev            # 开发环境镜像
├─ docker-compose.yml        # Docker Compose 编排
├─ .dockerignore             # Docker 构建忽略文件
├─ .env.example              # 环境变量示例
└─ README.md
```

## 本地开发

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env.local
```

编辑 `.env.local` 填入所需配置。

### 3. 启动开发服务器

```bash
npm run dev
# 访问 http://localhost:3000
```

主要页面入口：`app/page.tsx`，保存后热更新。

## Docker 开发环境

### 启动开发环境（支持热更新）

```bash
# 仅启动开发服务
docker compose up web-dev

# 或启动完整环境（含 Supabase）
docker compose --profile with-supabase up web-dev
```

开发服务将暴露在 `http://localhost:3001`，支持代码热更新。

## 生产构建与部署

### 本地生产构建

```bash
npm run build
npm run start  # 默认 3000 端口
```

### Docker 生产部署

#### 1. 使用 Docker Compose

```bash
# 构建并启动生产服务
docker compose up web --build -d

# 查看日志
docker compose logs -f web

# 停止服务
docker compose down
```

#### 2. 单独构建镜像

```bash
# 构建生产镜像
docker build -t nextjs-app:latest .

# 运行容器
docker run -d \
  --name nextjs-app \
  -p 3000:3000 \
  --env-file .env \
  nextjs-app:latest
```

### Docker 优化说明

1. **减少构建上下文**：通过 `.dockerignore` 排除 node_modules、.next、.git 等文件
2. **多阶段构建**：
   - `base` 阶段：基础镜像
   - `deps` 阶段：仅安装依赖
   - `builder` 阶段：构建应用
   - `runner` 阶段：最小化运行镜像
3. **Standalone 输出**：Next.js standalone 模式自动复制所需文件，减小镜像体积
4. **层缓存优化**：先复制 package.json，再复制源代码，最大化缓存利用
5. **非 root 用户**：使用非 root 用户运行，提高安全性

### Docker Compose 服务说明

| 服务名 | 端口 | 说明 | 配置文件 |
|--------|------|------|----------|
| `web` | 3000 | 生产环境服务 | Dockerfile |
| `web-dev` | 3001 | 开发环境服务（热更新） | Dockerfile.dev |
| `supabase` | 5432/8000 | Supabase 本地服务 | - |

**启动 Supabase 本地服务**（可选）：
```bash
docker compose --profile with-supabase up -d
```

## 监控与日志

### Sentry 错误监控

项目已集成 Sentry 用于错误监控。配置环境变量后启用：

```env
NEXT_PUBLIC_SENTRY_DSN=your_sentry_dsn
SENTRY_ORG=your_organization
SENTRY_PROJECT=your_project
SENTRY_AUTH_TOKEN=your_auth_token
```

功能特性：
- 客户端错误捕获与 Session Replay
- 服务端错误监控
- Edge Runtime 支持
- 性能追踪

### Web Vitals 性能监控

自动监控核心 Web 指标：
- **CLS** (Cumulative Layout Shift) - 布局稳定性
- **FID** (First Input Delay) - 交互响应性
- **FCP** (First Contentful Paint) - 内容绘制时间
- **LCP** (Largest Contentful Paint) - 最大内容绘制
- **TTFB** (Time to First Byte) - 首字节时间

指标数据默认输出到控制台，可配置发送至 Google Analytics。

### 结构化日志

使用 Pino 进行结构化日志记录：

```typescript
import logger from "@/lib/logger";

logger.info("应用启动成功");
logger.debug({ user: "test" }, "用户登录");
logger.error({ error: err }, "请求失败");
```

日志级别：`trace` < `debug` < `info` < `warn` < `error` < `fatal`

开发环境：美化输出
生产环境：JSON 格式，便于日志系统分析

## 配置

### 环境变量

复制 `.env.example` 为 `.env` 或 `.env.local` 并配置：

| 变量名 | 说明 |
|--------|------|
| `SUPABASE_URL` | Supabase 服务 URL |
| `SUPABASE_ANON_KEY` | Supabase 匿名密钥 |
| `GOOGLE_API_KEY` | Google AI API 密钥 |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry DSN |
| `SENTRY_ORG` | Sentry 组织名 |
| `SENTRY_PROJECT` | Sentry 项目名 |
| `LOG_LEVEL` | 日志级别 (debug/info/warn/error) |
| `NODE_ENV` | 运行环境 (development/production) |

### Next.js 配置

见 `next.config.ts`，已配置：
- `output: "standalone"` - 独立输出模式
- Sentry Webpack 插件
- instrumentation.ts 自动加载



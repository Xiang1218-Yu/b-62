## 项目简介

使用 `create-next-app` 初始化的 Next.js 应用，采用 App Router 与 TypeScript，未启用 ESLint 与 Tailwind。已预装：

- `@supabase/supabase-js`
- `@google/generative-ai`
- `@sentry/nextjs` — 错误监控与性能追踪
- `web-vitals` — 前端性能指标采集
- `pino` / `pino-pretty` — 结构化日志

## 项目结构

```
.
├─ app/                        # App Router 入口
│  ├─ layout.tsx               # 根布局（集成 Web Vitals）
│  ├─ page.tsx                 # 首页页面
│  ├─ globals.css              # 全局样式
│  ├─ page.module.css          # 首页样式
│  └─ api/vitals/route.ts      # Web Vitals 上报端点
├─ lib/                        # 工具库
│  ├─ vitals.ts                # Web Vitals 采集与上报逻辑
│  ├─ web-vitals.tsx           # 客户端 WebVitals 组件
│  └─ logger.ts                # 结构化日志（pino）
├─ public/                     # 静态资源
├─ sentry.client.config.ts     # Sentry 客户端配置
├─ sentry.server.config.ts     # Sentry 服务端配置
├─ sentry.edge.config.ts       # Sentry Edge 配置
├─ next.config.ts              # Next.js 配置（standalone + Sentry）
├─ Dockerfile                  # 生产多阶段构建
├─ Dockerfile.dev              # 开发环境构建
├─ docker-compose.yml          # 编排（生产 + 开发 + 数据库）
├─ .dockerignore               # Docker 构建上下文排除
├─ .env.example                # 环境变量模板
├─ package.json
└─ tsconfig.json
```

## 环境准备

1. 复制环境变量模板并填入实际值：

```bash
cp .env.example .env.local
```

2. 必填变量：

| 变量 | 说明 |
|---|---|
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry 项目 DSN |
| `SUPABASE_URL` | Supabase 项目 URL |
| `SUPABASE_ANON_KEY` | Supabase 匿名 Key |
| `GOOGLE_API_KEY` | Google Generative AI API Key |

3. 可选变量：

| 变量 | 默认值 | 说明 |
|---|---|---|
| `LOG_LEVEL` | `debug`（开发）/ `info`（生产） | 日志级别 |
| `SENTRY_ENVIRONMENT` | `development` | Sentry 环境标识 |
| `APP_PORT` | `3000` | 应用端口 |
| `DB_PORT` | `5432` | 数据库端口 |
| `POSTGRES_USER` | `postgres` | 数据库用户 |
| `POSTGRES_PASSWORD` | `postgres` | 数据库密码 |
| `POSTGRES_DB` | `app` | 数据库名 |

## 本地开发

### 方式一：直接运行

```bash
npm install
npm run dev
# 访问 http://localhost:3000
```

主要页面入口：`app/page.tsx`，保存后热更新。

### 方式二：Docker 开发环境

```bash
docker compose --profile dev up --build
```

开发模式特性：
- **Volume 映射**：项目目录挂载至容器 `/app`，代码修改即时热更新
- **node_modules 隔离**：使用命名卷 `app-node-modules`，避免宿主与容器模块冲突
- **轮询模式**：启用 `WATCHPACK_POLLING` 和 `CHOKIDAR_USEPOLLING`，保证容器内文件变更检测
- **数据库依赖**：自动等待 PostgreSQL 健康检查通过后启动

## 生产构建

### 方式一：直接构建

```bash
npm run build
npm run start
```

### 方式二：Docker 生产部署

```bash
docker compose up --build -d
```

生产镜像优化：
- **Standalone 输出**：`next.config.ts` 启用 `output: "standalone"`，仅打包运行时必要文件
- **多阶段构建**：`base` → `deps` → `builder` → `runner`，最终镜像不包含构建工具和 devDependencies
- **.dockerignore**：排除 `.next`、`node_modules`、`.git`、文档等无关文件，减少构建上下文
- **层缓存优化**：先复制 `package.json` + `package-lock.json` 安装依赖，再复制源码，依赖层可复用
- **非 root 用户**：以 `nextjs` 用户运行，提升安全性
- **最小依赖**：生产镜像仅包含 standalone 输出 + 静态资源，镜像体积远小于完整 `node_modules`

## Docker 架构说明

### 服务组成

| 服务 | 用途 | Profile |
|---|---|---|
| `web` | 生产环境 Next.js 应用 | 默认 |
| `web-dev` | 开发环境 Next.js 应用 | `dev` |
| `db` | Supabase PostgreSQL 数据库 | 默认 |

### 网络配置

所有服务通过 `app-network`（bridge 驱动）互联，服务间可使用容器名作为主机名通信。

### 健康检查

- `web`：每 30s 通过 `wget` 检测 `http://localhost:3000/`
- `db`：每 10s 通过 `pg_isready` 检测 PostgreSQL 可用性

### 服务依赖

`web` 和 `web-dev` 均配置 `depends_on`，等待 `db` 健康检查通过后启动。

## 错误监控（Sentry）

项目已集成 `@sentry/nextjs`，覆盖以下场景：

- **客户端错误**：自动捕获未处理异常和 Promise 拒绝
- **服务端错误**：捕获 API 路由和 SSR 中的异常
- **Edge Runtime 错误**：捕获 Middleware 等边缘运行时异常
- **Session Replay**：错误时 100% 采样，正常会话 10% 采样
- **性能追踪**：`tracesSampleRate: 1.0` 全量采集

配置文件：
- `sentry.client.config.ts` — 客户端初始化
- `sentry.server.config.ts` — 服务端初始化
- `sentry.edge.config.ts` — Edge 初始化
- `next.config.ts` — 通过 `withSentryConfig` 包装，自动上传 Source Map

## 性能监控（Web Vitals）

通过 `web-vitals` 库采集以下核心指标：

| 指标 | 含义 |
|---|---|
| LCP | 最大内容绘制 |
| INP | 交互到下一次绘制 |
| CLS | 累积布局偏移 |
| FCP | 首次内容绘制 |
| TTFB | 首字节时间 |

数据流：
1. 客户端采集指标 → `lib/vitals.ts`
2. 通过 `WebVitals` 组件（`lib/web-vitals.tsx`）在 `layout.tsx` 中初始化
3. 指标同时上报至 `/api/vitals`（结构化日志记录）和 Sentry（`setMeasurement`）
4. 当指标评级为 `poor` 时，自动向 Sentry 发送 warning 级别消息

## 结构化日志

基于 `pino` 实现结构化日志（`lib/logger.ts`）：

```typescript
import logger from "@/lib/logger";

logger.info({ userId: "123" }, "User logged in");
logger.error({ err, path: "/api/data" }, "Request failed");
logger.debug("Debug message");
```

特性：
- 开发环境使用 `pino-pretty` 格式化输出（彩色、可读时间戳）
- 生产环境输出 JSON 格式，便于日志采集系统解析
- 每条日志包含 `service`、`env`、`pid`、`host`、`node_version` 等上下文
- 日志级别通过 `LOG_LEVEL` 环境变量控制

## 常见问题

### Docker 构建失败

- 检查 `.dockerignore` 是否正确排除了 `node_modules` 和 `.next`
- 确认 `output: "standalone"` 已在 `next.config.ts` 中启用
- 清理构建缓存：`docker compose build --no-cache`

### 开发环境热更新不生效

- 确认使用 `--profile dev` 启动：`docker compose --profile dev up`
- 检查 volume 映射是否正确挂载
- 确保 `WATCHPACK_POLLING` 和 `CHOKIDAR_USEPOLLING` 已设置为 `"true"`

### Sentry 未上报

- 检查 `NEXT_PUBLIC_SENTRY_DSN` 是否正确配置
- 确认 DSN 使用 `NEXT_PUBLIC_` 前缀（客户端需要）
- 查看 Sentry 项目设置中的环境过滤器

### 数据库连接失败

- 确认 `db` 服务健康检查通过：`docker compose ps`
- 检查 `SUPABASE_URL` 是否正确（本地开发可使用 `http://db:5432`）

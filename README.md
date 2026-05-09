## 项目简介

使用 `create-next-app` 初始化的 Next.js 应用，采用 App Router 与 TypeScript，未启用 ESLint 与 Tailwind。已预装：

- `@supabase/supabase-js`
- `@google/generative-ai`

## 项目结构（主要文件）

```
.
├─ app/                    # App Router 入口
│  ├─ layout.tsx           # 根布局
│  ├─ page.tsx             # 首页页面
│  ├─ globals.css          # 全局样式
│  ├─ page.module.css      # 首页样式
│  ├─ error.tsx            # 错误边界（集成 Sentry）
│  ├─ web-vitals-provider.tsx  # Web Vitals 性能监控
│  └─ web-vitals.ts        # Web Vitals 上报工具
├─ lib/
│  └─ logger.ts            # 结构化日志
├─ public/                 # 静态资源
├─ sentry.client.config.ts # Sentry 客户端配置
├─ sentry.server.config.ts # Sentry 服务端配置
├─ sentry.edge.config.ts   # Sentry Edge Runtime 配置
├─ instrumentation.ts      # Sentry 初始化
├─ next.config.ts          # Next.js 配置
├─ package.json            # 项目依赖与脚本
├─ tsconfig.json           # TypeScript 配置
├─ Dockerfile              # 多阶段构建镜像（已优化）
├─ docker-compose.yml      # 服务编排（生产环境）
├─ docker-compose.dev.yml  # 服务编排（开发环境）
├─ .dockerignore           # Docker 构建上下文忽略
└─ .env.example            # 环境变量示例
```

## 本地开发

### 快速开始

```bash
# 复制环境变量
cp .env.example .env.local

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问 http://localhost:3000
```

### 使用 Docker 开发

```bash
# 启动开发环境（包含热更新）
docker compose -f docker-compose.dev.yml up --build

# 访问 http://localhost:3000
```

开发环境特性：
- 代码热更新（通过 volume 映射）
- 调试端口 9229
- 自动重启
- PostgreSQL 数据库依赖

## 生产构建

### 本地构建

```bash
npm run build
npm run start  # 默认 3000 端口
```

### Docker 生产部署

```bash
# 构建并启动生产环境
docker compose up --build -d

# 查看服务状态
docker compose ps

# 查看日志
docker compose logs -f web

# 停止服务
docker compose down
```

### 健康检查

应用内置健康检查，Docker 会每 30 秒检查一次服务状态：

```bash
docker inspect nextjs-prod | grep -A 10 Health
```

## Docker 优化说明

### 构建上下文优化

通过 `.dockerignore` 文件减少构建上下文，忽略以下内容：
- `node_modules`、`.next`、`out` 等构建产物
- `.git` 目录和 IDE 配置文件
- 日志文件和测试覆盖率报告
- 环境变量文件（避免敏感信息泄露）

### 多阶段构建优化

Dockerfile 采用三阶段构建策略：

1. **deps 阶段**（依赖安装）
   - 基于 `node:20-alpine`
   - 仅复制 `package.json` 和 `package-lock.json`
   - 使用 `npm ci` 确保依赖版本一致性
   - 这一层可被有效缓存，只有依赖变化时才重建

2. **builder 阶段**（构建阶段）
   - 从 deps 阶段复制 `node_modules`
   - 复制源码并执行 `npm run build`
   - 启用 Next.js 的 `standalone` 输出模式

3. **runner 阶段**（运行阶段）
   - 仅包含运行时必需的文件
   - 使用非 root 用户 `nextjs` 提升安全性
   - 体积大幅减小（仅 standalone 输出 + 静态资源）
   - 包含健康检查配置

### 镜像体积优化

通过 Next.js 的 `output: "standalone"` 配置：
- 自动追踪依赖，仅包含必要的模块
- 移除开发依赖和未使用的代码
- 生产镜像体积可减少 50% 以上

## 服务编排说明

### 网络配置

- 使用自定义桥接网络 `app-network`
- 服务间通过容器名（如 `db`）进行内部通信
- 外部访问通过端口映射实现

### 服务依赖

```
web/web-dev
    ↓
   db (PostgreSQL)
```

- 应用服务依赖数据库服务
- 数据库启动后应用才会启动
- 数据库包含健康检查确保服务就绪

### Volume 配置

开发环境：
- 源码目录映射到容器，支持热更新
- `node_modules` 使用匿名 volume，避免覆盖宿主机依赖
- `.next` 使用匿名 volume，提升构建性能

生产环境：
- PostgreSQL 数据使用命名 volume `postgres-data` 持久化
- 应用代码内置于镜像，不使用 volume 映射

## 监控与日志

### Sentry 错误监控

项目已集成 Sentry，支持：
- 客户端错误捕获
- 服务端错误捕获
- Edge Runtime 错误捕获
- 性能追踪

**配置方式：**

1. 在 [Sentry](https://sentry.io/) 创建项目
2. 配置环境变量：
   ```bash
   SENTRY_DSN=your-sentry-dsn
   NEXT_PUBLIC_SENTRY_DSN=your-sentry-dsn
   ```

### Web Vitals 性能监控

集成 Web Vitals 监控核心性能指标：
- **CLS** (Cumulative Layout Shift) - 布局稳定性
- **FID** (First Input Delay) - 交互响应性
- **FCP** (First Contentful Paint) - 首屏内容加载
- **LCP** (Largest Contentful Paint) - 最大内容绘制
- **TTFB** (Time to First Byte) - 首字节时间

开发环境下，指标会自动输出到控制台。

### 结构化日志

使用 `lib/logger.ts` 输出 JSON 格式日志：

```typescript
import { logger } from "@/lib/logger";

logger.info("User logged in", { userId: "123", ip: "192.168.1.1" });
logger.error("Failed to save data", { error: err.message, stack: err.stack });
logger.debug("Cache hit", { key: cacheKey });
```

日志格式：
```json
{
  "timestamp": "2024-01-01T00:00:00.000Z",
  "level": "info",
  "message": "User logged in",
  "context": { "userId": "123", "ip": "192.168.1.1" },
  "service": "nextjs-app",
  "environment": "production"
}
```

## 环境变量配置

复制 `.env.example` 为 `.env.local` 并填入实际值：

```bash
cp .env.example .env.local
```

### 必需配置

| 变量名 | 说明 | 示例 |
|--------|------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 项目 URL | `https://xxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase 匿名密钥 | `eyJhbGciOiJIUzI1Ni...` |
| `GOOGLE_GENAI_API_KEY` | Google Generative AI API Key | `AIzaSy...` |

### 可选配置

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `SENTRY_DSN` | Sentry DSN（服务端） | - |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry DSN（客户端） | - |
| `POSTGRES_USER` | PostgreSQL 用户名 | `postgres` |
| `POSTGRES_PASSWORD` | PostgreSQL 密码 | `postgres` |
| `POSTGRES_DB` | PostgreSQL 数据库名 | `appdb` |
| `POSTGRES_HOST` | PostgreSQL 主机 | `db` |
| `POSTGRES_PORT` | PostgreSQL 端口 | `5432` |
| `NODE_ENV` | 运行环境 | `development` |
| `PORT` | 应用端口 | `3000` |

## 主要页面入口

`app/page.tsx`，保存后热更新。

## 注意事项

### 常见排错

- 端口占用：修改 package.json 的 dev 脚本或设置 PORT 环境变量
- 环境变量：本地使用 .env.local；CI 用 Vercel/自托管的密钥管理
- 依赖缓存：删除 node_modules 与 package-lock.json 后重新安装
- Docker 构建失败：确保 `.dockerignore` 配置正确，避免不必要的文件被打包
- 数据库连接：在 Docker 环境中，数据库主机名是 `db` 而非 `localhost`

### 快速检查清单

- App Router 是否启用：确认 app/ 目录存在且 page.tsx 可访问
- TypeScript 正常：运行 `npm run build` 应无类型错误
- 样式方案：未启用 Tailwind，使用全局 CSS/模块 CSS
- Docker 镜像：确保 `.dockerignore` 已排除 `node_modules` 和 `.next`

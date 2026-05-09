import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <header className={styles.hero}>
          <span className={styles.pill}>Setup Guide · App Router + TS</span>
          <h1 className={styles.title}>Next.js 初始化与相关依赖安装</h1>
          <p className={styles.subtitle}>
            使用 App Router + TypeScript，禁用 ESLint 和 Tailwind，以及安装 Supabase 和 Google Generative AI SDK。
          </p>
          <div className={styles.badgeRow}>
            <span className={styles.badge}>no ESLint</span>
            <span className={styles.badge}>no Tailwind</span>
            <span className={styles.badge}>TypeScript</span>
            <span className={styles.badge}>App Router</span>
          </div>
        </header>

        <section className={styles.infoCard}>
          <h2 className={styles.infoTitle}>安装步骤</h2>
          <div className={styles.stack}>
            <article className={styles.card}>
              <h3>1) 初始化项目</h3>
              <p className={styles.muted}>在当前目录执行，使用 npm，禁用 ESLint 与 Tailwind。</p>
              <div className={styles.codeBlock}>
{`npx create-next-app@latest . \
  --typescript --app --no-eslint --no-tailwind --use-npm`}
              </div>
              <ul className={styles.list}>
                <li>入口：app/ 路由已开启。</li>
                <li>已生成 tsconfig、next.config.ts。</li>
                <li>若需改用 pnpm/yarn，请改用对应的 --use-pnpm / --use-yarn。</li>
              </ul>
              <div className={styles.linkRow}>
                <a
                  href="https://nextjs.org/docs/app"
                  target="_blank"
                  rel="noreferrer"
                >
                  Next.js 文档
                </a>
              </div>
            </article>

            <article className={styles.card}>
              <h3>2) 安装业务依赖</h3>
              <p className={styles.muted}>Supabase 客户端 + Google Generative AI SDK。</p>
              <div className={styles.codeBlock}>
{`npm install @supabase/supabase-js @google/generative-ai`}
              </div>
              <ul className={styles.list}>
                <li>如需 edge runtime，请确保仅使用受支持的 API。</li>
                <li>env 示例：SUPABASE_URL、SUPABASE_ANON_KEY、GOOGLE_API_KEY。</li>
              </ul>
              <div className={styles.linkRow}>
                <a
                  href="https://supabase.com/docs/reference/javascript/installing"
                  target="_blank"
                  rel="noreferrer"
                >
                  Supabase 文档
                </a>
                <a
                  href="https://ai.google.dev/gemini-api/docs/get-started"
                  target="_blank"
                  rel="noreferrer"
                >
                  Google Generative AI 文档
                </a>
              </div>
            </article>

            <article className={styles.card}>
              <h3>3) 开发与构建</h3>
              <div className={styles.codeBlock}>
{`npm run dev
npm run build
npm run start`}
              </div>
              <ul className={styles.list}>
                <li>开发模式默认 http://localhost:3000。</li>
                <li>生产前请检查 env 文件未被提交（.gitignore）。</li>
              </ul>
            </article>

            <article className={styles.card}>
              <h3>4) 建议后续步骤</h3>
              <ul className={styles.list}>
                <li>在 app/ 目录下新建 /api 路由处理 Supabase/AI 调用。</li>
                <li>封装 client：创建 lib/supabaseClient.ts、lib/ai.ts。</li>
                <li>添加布局：全局导航、暗色适配、错误边界。</li>
                <li>若需要 lint，再按需添加 ESLint 与配置。</li>
              </ul>
            </article>
          </div>
        </section>

        <section className={styles.infoCard}>
          <h2 className={styles.infoTitle}>注意事项</h2>
          <div className={styles.stack}>
            <article className={styles.card}>
              <h3>常见排错</h3>
              <ul className={styles.list}>
                <li>端口占用：修改 package.json 的 dev 脚本或设置 PORT 环境变量。</li>
                <li>环境变量：本地使用 .env.local；CI 用 Vercel/自托管的密钥管理。</li>
                <li>依赖缓存：删除 node_modules 与 package-lock.json 后重新安装。</li>
              </ul>
            </article>

            <article className={styles.card}>
              <h3>快速检查清单</h3>
              <ul className={styles.list}>
                <li>App Router 是否启用：确认 app/ 目录存在且 page.tsx 可访问。</li>
                <li>TypeScript 正常：运行 npm run build 应无类型错误。</li>
                <li>样式方案：未启用 Tailwind，使用全局 CSS/模块 CSS。</li>
              </ul>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 类型检查由 `pnpm typecheck`（turbo）单独负责；DOCS_SKIP_TYPECHECK=1 时 next build 跳过，便于并行开发期间先预览
  typescript: { ignoreBuildErrors: process.env.DOCS_SKIP_TYPECHECK === "1" },
  // 视觉测试用的临时构建输出到 DOCS_DIST_DIR（如 .next-visual），不覆盖预览服务正在使用的 .next
  distDir: process.env.DOCS_DIST_DIR ?? ".next",
  // 线上发布（Cloudflare Pages）用静态导出：DOCS_EXPORT=1 next build → out/；本地预览服务仍用 next start
  output: process.env.DOCS_EXPORT === "1" ? "export" : undefined,
  // GitHub Pages 项目页部署在子路径下（NEXT_PUBLIC_BASE_PATH=/domoai-design-system-site）
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  // 静态导出时每页生成 xxx/index.html（GitHub Pages 直接打开 / 刷新子页面都能找到文件）
  trailingSlash: process.env.DOCS_EXPORT === "1",
  // 构建（静态页面生成）最多 2 个并行进程：容器内存上限 6G，默认按核数开 7 个会被系统杀掉
  experimental: { cpus: Number(process.env.DOCS_BUILD_CPUS ?? 2) },
  transpilePackages: ["@domoai/ui", "@domoai/icons", "@domoai/tokens", "@domoai/visual-tests"],
};

export default nextConfig;

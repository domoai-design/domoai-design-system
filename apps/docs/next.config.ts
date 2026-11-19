import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 类型检查由 `pnpm typecheck`（turbo）单独负责；DOCS_SKIP_TYPECHECK=1 时 next build 跳过，便于并行开发期间先预览
  typescript: { ignoreBuildErrors: process.env.DOCS_SKIP_TYPECHECK === "1" },
  transpilePackages: ["@domoai/ui", "@domoai/icons", "@domoai/tokens", "@domoai/visual-tests"],
};

export default nextConfig;

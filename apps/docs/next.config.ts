import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@domoai/ui", "@domoai/icons", "@domoai/tokens"],
};

export default nextConfig;

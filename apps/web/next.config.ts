import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The workspace packages ship TypeScript source.
  transpilePackages: ["@imperium/config", "@imperium/rules"],
};

export default nextConfig;

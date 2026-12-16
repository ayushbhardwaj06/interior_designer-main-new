import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  devIndicators: false,

  experimental: {
    authInterrupts: true,
    typedEnv: true,
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**", // any image handle in this
      },
    ],
  },
};

export default nextConfig;

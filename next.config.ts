import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Set only by the Docker build, which ships the standalone server.
  output: process.env.BUILD_STANDALONE ? "standalone" : undefined,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "**",
      },
    ],
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@bug-time-machine/contracts",
    "@bug-time-machine/replay",
  ],
};

export default nextConfig;

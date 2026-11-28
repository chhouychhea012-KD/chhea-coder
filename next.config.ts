import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  experimental: { agentUpgrade: "security" },
  async redirects() {
    return [
      { source: "/", destination: "/home", permanent: false },
      { source: "/km", destination: "/home/km", permanent: false },
    ];
  },
};
export default nextConfig;

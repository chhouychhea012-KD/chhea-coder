import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  output: "standalone",
  deploymentId: process.env.DEPLOYMENT_VERSION,
  experimental: { agentUpgrade: "security" },
  async redirects() {
    return [
      { source: "/", destination: "/home", permanent: false },
      { source: "/km", destination: "/home/km", permanent: false },
    ];
  },
};
export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Phone photos are often several MB; default Server Action limit is 1 MB (E394).
    serverActions: {
      bodySizeLimit: "21mb",
    },
    // Proxy/middleware body clone default is 10 MB — keep in sync with uploads.
    proxyClientMaxBodySize: "21mb",
  },
};

export default nextConfig;

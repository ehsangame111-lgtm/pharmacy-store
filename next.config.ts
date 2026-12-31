import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/orders": ["./node_modules/.prisma/client/*rhel-openssl-3.0.x*"],
    "/api/prescriptions/upload": ["./node_modules/.prisma/client/*rhel-openssl-3.0.x*"],
  },
  async rewrites() {
    return [
      {
        source: "/uploads/:path*",
        destination: "/api/media/:path*",
      },
    ];
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    const gatewayUrl =
      process.env.GATEWAY_SERVICE_URL ||
      process.env.NEXT_PUBLIC_GATEWAY_URL ||
      "";

    const authServiceUrl =
      gatewayUrl ||
      process.env.AUTH_SERVICE_URL ||
      process.env.NEXT_PUBLIC_AUTH_API_URL ||
      "http://localhost:7071";

    const petoraServiceUrl =
      gatewayUrl ||
      process.env.PETORA_SERVICE_URL ||
      process.env.NEXT_PUBLIC_PETORA_API_URL ||
      "http://localhost:7073";

    return [
      {
        source: "/api/auth/:path*",
        destination: `${authServiceUrl}/api/auth/:path*`,
      },
      {
        source: "/api/petora/:path*",
        destination: `${petoraServiceUrl}/api/petora/:path*`,
      },
    ];
  },
};

export default nextConfig;

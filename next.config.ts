import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  // Allow the preview gateway (z.ai sandbox) to load Next.js dev resources.
  // Without this the gateway Host header is rejected by the dev server.
  // `**` matches one or more subdomain labels, so no session-specific
  // hostname has to be hardcoded here.
  // localhost is allowed automatically. 127.0.0.1 is a different host, so
  // opening the dev server by IP otherwise blocks the client scripts.
  allowedDevOrigins: ["127.0.0.1", "**.space-z.ai"],
};

export default nextConfig;

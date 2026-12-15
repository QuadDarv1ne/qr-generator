import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  // Allow the preview gateway (z.ai sandbox) to load Next.js dev resources.
  // Without this the gateway Host header is rejected by the dev server.
  // `**` matches one or more subdomain labels, so no session-specific
  // hostname has to be hardcoded here.
  allowedDevOrigins: ["**.space-z.ai"],
};

export default nextConfig;

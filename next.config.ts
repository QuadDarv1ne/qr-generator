import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  // Allow the sandbox preview gateway to load Next.js dev resources.
  // Without this the gateway Host header is rejected by the dev server.
  allowedDevOrigins: [
    "preview-chat-33c9f03c-bf6e-4085-b328-df04b832bf98.space-z.ai",
    ".space-z.ai",
  ],
};

export default nextConfig;
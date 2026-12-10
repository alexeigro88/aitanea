import type { NextConfig } from "next";
const config: NextConfig = {
  serverExternalPackages: ["playwright", "lighthouse"],
  outputFileTracingExcludes: { "*": ["./worker/**", "./.data/**"] },
};
export default config;

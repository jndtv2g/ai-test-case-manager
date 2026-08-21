import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Turbopack rooted in this app. A package-lock.json in the parent
  // home directory would otherwise be treated as the workspace root.
  turbopack: {
    root: path.join(__dirname),
  },
  // Agent instruction files belong to a later milestone.
  agentRules: false,
};

export default nextConfig;

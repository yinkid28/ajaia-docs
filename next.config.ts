import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite (the local fallback database) ships WebAssembly files, so keep it out of the server bundle.
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;

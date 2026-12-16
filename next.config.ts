import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents and partialPrefetching removed — these Next.js 16 features
  // are incompatible with route segment configs (dynamic, revalidate) and
  // require a full Cache Components migration. Using standard Next.js caching instead.
};

export default nextConfig;

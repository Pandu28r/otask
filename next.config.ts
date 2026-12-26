import type { NextConfig } from 'next';

// Every page depends on who is signed in, so pages are rendered per request.
// cacheComponents and partialPrefetching stay off: with them on, reading the
// session outside <Suspense> fails the build.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' },
    },
  },
};

export default nextConfig;

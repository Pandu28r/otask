import type { NextConfig } from 'next';

// Every page depends on who is signed in, so pages are rendered per request.
// cacheComponents and partialPrefetching stay off: with them on, reading the
// session outside <Suspense> fails the build.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{
    source: '/:path*',
    headers: [
      // No other site may show Otask inside a frame, so nobody can be tricked into clicking our buttons
      { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
      { key: 'X-Frame-Options', value: 'DENY' }, // the same for old browsers
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    ],
  }],
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' },
    },
  },
};

export default nextConfig;

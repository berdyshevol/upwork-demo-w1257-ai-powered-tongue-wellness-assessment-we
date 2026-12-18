import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Dev-only: lets the dev server hydrate when opened via 127.0.0.1 as well as localhost.
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
  turbopack: { root: process.cwd() },
  async headers() {
    return [
      {
        // The tool is meant to be iframed into the practice's own website.
        source: '/:path*',
        headers: [{ key: 'Content-Security-Policy', value: 'frame-ancestors *' }],
      },
    ];
  },
};

export default nextConfig;

import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  // Самодостатня збірка потрібна лише Docker-образу; локально `npm start` працює як раніше
  output: process.env.BUILD_STANDALONE === '1' ? 'standalone' : undefined,
};

export default config;

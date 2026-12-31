import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  // Мета-теги завжди в <head>: Telegram немає у вбудованому списку ботів, і прев'ю посилання було б порожнім
  htmlLimitedBots: /.*/,
  // Самодостатня збірка потрібна лише Docker-образу; локально `npm start` працює як раніше
  output: process.env.BUILD_STANDALONE === '1' ? 'standalone' : undefined,
};

export default config;

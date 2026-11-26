import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  // Path to your Prisma schema file relative to this config file
  schema: './schema.prisma',
  datasource: {
    url: env('DATABASE_URL'),
  },
});

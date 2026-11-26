import { defineConfig } from '@prisma/prisma7';

export default defineConfig({
  datasource: {
    db: {
      provider: 'postgresql',
      url: process.env.DATABASE_URL,
    },
  },
  generator: {
    client: {
      provider: 'prisma-client-js',
    },
  },
});

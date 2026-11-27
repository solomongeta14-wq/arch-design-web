import { PrismaConfig } from "@prisma/prisma7";

const config: PrismaConfig = {
  datasource: {
    url: process.env.DATABASE_URL,
    // provider is inferred by Prisma based on the URL scheme
  },
};

export default config;


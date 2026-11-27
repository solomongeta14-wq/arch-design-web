import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    if (process.env.DATABASE_URL) {
      try {
        await this.$connect();
      } catch (err) {
        this.logger.warn(
          `Database connection unavailable at startup (${(err as Error).message}). Health endpoint will report disconnected.`
        );
      }
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}

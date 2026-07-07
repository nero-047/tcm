import { Injectable, OnModuleDestroy } from "@nestjs/common";
import Redis from "ioredis";

@Injectable()
export class RedisService implements OnModuleDestroy {
  private client: Redis | null = null;

  getClient(): Redis {
    if (!this.client) {
      this.client = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379");
    }
    return this.client;
  }

  async onModuleDestroy() {
    await this.client?.quit();
  }
}

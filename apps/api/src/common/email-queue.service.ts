import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { Queue } from "bullmq";

@Injectable()
export class EmailQueueService implements OnModuleDestroy {
  private queue: Queue;

  constructor() {
    this.queue = new Queue("email", {
      connection: { url: process.env.REDIS_URL ?? "redis://localhost:6379" },
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: "exponential", delay: 2000 },
      },
    });
  }

  async send(data: { to: string; subject: string; html: string }) {
    await this.queue.add("send-email", data);
  }

  async onModuleDestroy() {
    await this.queue.close();
  }
}

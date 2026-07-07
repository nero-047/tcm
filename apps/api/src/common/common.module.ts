import { Global, Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { RedisService } from "./redis.service";
import { EmailQueueService } from "./email-queue.service";
import { StorageService } from "./storage.service";
import { AuditService } from "./audit.service";

@Global()
@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? "dev-secret",
      signOptions: { expiresIn: "15m" },
    }),
  ],
  providers: [RedisService, EmailQueueService, StorageService, AuditService],
  exports: [JwtModule, RedisService, EmailQueueService, StorageService, AuditService],
})
export class CommonModule {}

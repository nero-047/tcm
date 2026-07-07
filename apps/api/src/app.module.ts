import { Module } from "@nestjs/common";
import { ThrottlerModule } from "@nestjs/throttler";
import { AuthModule } from "./auth/auth.module";
import { UsersModule } from "./users/users.module";
import { CrudModule } from "./crud/crud.module";
import { TenantsModule } from "./tenants/tenants.module";
import { CommonModule } from "./common/common.module";

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    CommonModule,
    AuthModule,
    UsersModule,
    TenantsModule,
    CrudModule,
  ],
})
export class AppModule {}

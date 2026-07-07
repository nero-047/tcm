import { Controller, Post, Get, Body, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { TenantsService } from "./tenants.service";
import { createTenantSchema } from "@crm/shared";

@UseGuards(AuthGuard("jwt"))
@Controller("tenants")
export class TenantsController {
  constructor(private tenants: TenantsService) {}

  @Post()
  async create(@Body() body: unknown, @Req() req: any) {
    const data = createTenantSchema.parse(body);
    return this.tenants.create(data, req.user.userId);
  }

  @Get()
  async list(@Req() req: any) {
    return this.tenants.list(req.user.userId);
  }
}

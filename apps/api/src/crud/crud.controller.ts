import { Controller, Get, Post, Put, Delete, Param, Body, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CrudService } from "./crud.service";
import { TenantGuard } from "../common/tenant.guard";
import { db, tenants } from "@crm/db";
import { eq } from "drizzle-orm";

@UseGuards(AuthGuard("jwt"), TenantGuard)
@Controller(":tenantSlug")
export class CrudController {
  constructor(private crud: CrudService) {}

  private async resolveTenant(slug: string): Promise<number> {
    const [tenant] = await db.select().from(tenants).where(eq(tenants.slug, slug)).limit(1);
    if (!tenant) throw new Error("Tenant not found");
    return tenant.id;
  }

  @Get("dashboard/summary")
  async summary(@Param("tenantSlug") slug: string) {
    const tenantId = await this.resolveTenant(slug);
    return this.crud.summary(tenantId);
  }

  @Get(":entity")
  async list(@Param("tenantSlug") slug: string, @Param("entity") entity: string) {
    const tenantId = await this.resolveTenant(slug);
    return this.crud.list(entity as any, tenantId);
  }

  @Post(":entity")
  async create(
    @Param("tenantSlug") slug: string,
    @Param("entity") entity: string,
    @Body() body: Record<string, unknown>,
    @Req() req: any,
  ) {
    const tenantId = await this.resolveTenant(slug);
    return this.crud.create(entity as any, tenantId, body, req.user?.userId);
  }

  @Get(":entity/:id")
  async get(
    @Param("tenantSlug") slug: string,
    @Param("entity") entity: string,
    @Param("id") id: string,
  ) {
    const tenantId = await this.resolveTenant(slug);
    return this.crud.get(entity as any, tenantId, Number(id));
  }

  @Put(":entity/:id")
  async update(
    @Param("tenantSlug") slug: string,
    @Param("entity") entity: string,
    @Param("id") id: string,
    @Body() body: Record<string, unknown>,
    @Req() req: any,
  ) {
    const tenantId = await this.resolveTenant(slug);
    return this.crud.update(entity as any, tenantId, Number(id), body, req.user?.userId);
  }

  @Delete(":entity/:id")
  async delete(
    @Param("tenantSlug") slug: string,
    @Param("entity") entity: string,
    @Param("id") id: string,
    @Req() req: any,
  ) {
    const tenantId = await this.resolveTenant(slug);
    return this.crud.delete(entity as any, tenantId, Number(id), req.user?.userId);
  }
}

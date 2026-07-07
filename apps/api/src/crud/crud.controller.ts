import { Controller, Get, Post, Put, Delete, Param, Body, Req, UseGuards, HttpCode } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CrudService } from "./crud.service";
import { TenantGuard } from "../common/tenant.guard";
import { db, tenants } from "@crm/db";
import { eq } from "drizzle-orm";
import { createContactSchema, createCompanySchema, createDealSchema, createTaskSchema } from "@crm/shared";

const SCHEMAS: Record<string, (d: unknown) => any> = {
  contacts: (d) => createContactSchema.parse(d),
  companies: (d) => createCompanySchema.parse(d),
  deals: (d) => createDealSchema.parse(d),
  tasks: (d) => createTaskSchema.parse(d),
};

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
    return this.crud.summary(await this.resolveTenant(slug));
  }

  @Get("activities")
  async activities(@Param("tenantSlug") slug: string) {
    return this.crud.getActivities(await this.resolveTenant(slug));
  }

  @Get("pipelines/:id/stages")
  async pipelineStages(@Param("tenantSlug") slug: string, @Param("id") id: string) {
    return this.crud.getPipelineStages(await this.resolveTenant(slug), Number(id));
  }

  @Get(":entity")
  async list(@Param("tenantSlug") slug: string, @Param("entity") entity: string) {
    return this.crud.list(entity, await this.resolveTenant(slug));
  }

  @Post(":entity")
  async create(
    @Param("tenantSlug") slug: string,
    @Param("entity") entity: string,
    @Body() body: Record<string, unknown>,
    @Req() req: any,
  ) {
    const data = SCHEMAS[entity]?.(body) ?? body;
    return this.crud.create(entity, await this.resolveTenant(slug), data, req.user?.userId);
  }

  @Get(":entity/:id")
  async get(
    @Param("tenantSlug") slug: string,
    @Param("entity") entity: string,
    @Param("id") id: string,
  ) {
    return this.crud.get(entity, await this.resolveTenant(slug), Number(id));
  }

  @Put(":entity/:id")
  async update(
    @Param("tenantSlug") slug: string,
    @Param("entity") entity: string,
    @Param("id") id: string,
    @Body() body: Record<string, unknown>,
    @Req() req: any,
  ) {
    return this.crud.update(entity, await this.resolveTenant(slug), Number(id), body, req.user?.userId);
  }

  @Delete(":entity/:id")
  @HttpCode(204)
  async delete(
    @Param("tenantSlug") slug: string,
    @Param("entity") entity: string,
    @Param("id") id: string,
    @Req() req: any,
  ) {
    await this.crud.delete(entity, await this.resolveTenant(slug), Number(id), req.user?.userId);
  }
}

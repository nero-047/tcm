import { Injectable, ConflictException } from "@nestjs/common";
import { db, tenants, memberships, pipelines, pipelineStages } from "@crm/db";
import { eq } from "drizzle-orm";
import { AuditService } from "../common/audit.service";

@Injectable()
export class TenantsService {
  constructor(private audit: AuditService) {}

  async create(data: { name: string; slug: string }, userId: number) {
    const existing = await db.select().from(tenants).where(eq(tenants.slug, data.slug)).limit(1);
    if (existing.length > 0) throw new ConflictException("Organization slug already taken");

    const [tenant] = await db.insert(tenants).values(data).returning();

    await db.insert(memberships).values({ userId, tenantId: tenant.id, role: "admin" });

    const [pipeline] = await db.insert(pipelines).values({
      tenantId: tenant.id, name: "Default Pipeline", isDefault: true,
    }).returning();

    const stages = [
      { name: "Qualified", color: "#3b82f6", order: 1 },
      { name: "Proposal", color: "#f59e0b", order: 2 },
      { name: "Closed Won", color: "#10b981", order: 3 },
    ];
    for (const stage of stages) {
      await db.insert(pipelineStages).values({ ...stage, pipelineId: pipeline.id });
    }

    await this.audit.log({
      tenantId: tenant.id, userId, action: "create_tenant", entityType: "tenant", entityId: tenant.id, newValue: data,
    });

    return tenant;
  }

  async list(userId: number) {
    return await db
      .select({ id: tenants.id, name: tenants.name, slug: tenants.slug, logoUrl: tenants.logoUrl })
      .from(memberships)
      .innerJoin(tenants, eq(memberships.tenantId, tenants.id))
      .where(eq(memberships.userId, userId));
  }
}

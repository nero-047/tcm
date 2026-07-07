import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { db, contacts, companies, deals, tasks, pipelines, pipelineStages, activities } from "@crm/db";
import { eq, and, sql, desc } from "drizzle-orm";
import { AuditService } from "../common/audit.service";

const TABLES = { contacts, companies, deals, tasks, pipelines, pipelineStages } as const;

const VALIDATORS: Record<string, (data: any) => any> = {
  contacts: (d) => d,
  companies: (d) => d,
  deals: (d) => d,
  tasks: (d) => d,
};

@Injectable()
export class CrudService {
  constructor(private audit: AuditService) {}

  async list(entity: string, tenantId: number) {
    const table = (TABLES as any)[entity];
    if (!table) throw new NotFoundException("Unknown entity");
    const result = await db.select().from(table).where(eq(table.tenantId, tenantId));
    return result as any[];
  }

  async create(entity: string, tenantId: number, data: any, userId?: number) {
    const table = (TABLES as any)[entity];
    if (!table) throw new NotFoundException("Unknown entity");
    VALIDATORS[entity]?.(data);

    const result = await db.insert(table).values({ ...data, tenantId }).returning();
    const record = (result as any[])[0];

    await this.audit.log({
      tenantId, userId, action: "create", entityType: entity,
      entityId: record?.id, newValue: data,
    });

    await this.logActivity(tenantId, userId, "create", entity, record?.id, `${entity} created`);

    return record;
  }

  async get(entity: string, tenantId: number, id: number) {
    const table = (TABLES as any)[entity];
    if (!table) throw new NotFoundException("Unknown entity");
    const result = await db.select().from(table)
      .where(and(eq(table.id, id), eq(table.tenantId, tenantId))).limit(1);
    const records = result as any[];
    if (!records[0]) throw new NotFoundException(`${entity} not found`);
    return records[0];
  }

  async update(entity: string, tenantId: number, id: number, data: any, userId?: number) {
    const table = (TABLES as any)[entity];
    if (!table) throw new NotFoundException("Unknown entity");

    const old = await this.get(entity, tenantId, id);
    const result = await db.update(table).set(data)
      .where(and(eq(table.id, id), eq(table.tenantId, tenantId))).returning();
    const record = (result as any[])[0];

    await this.audit.log({
      tenantId, userId, action: "update", entityType: entity,
      entityId: id, oldValue: old, newValue: data,
    });

    await this.logActivity(tenantId, userId, "update", entity, id, `${entity} updated`);

    return record;
  }

  async delete(entity: string, tenantId: number, id: number, userId?: number) {
    const table = (TABLES as any)[entity];
    if (!table) throw new NotFoundException("Unknown entity");

    await this.get(entity, tenantId, id);
    await db.delete(table).where(and(eq(table.id, id), eq(table.tenantId, tenantId)));

    await this.audit.log({
      tenantId, userId, action: "delete", entityType: entity, entityId: id,
    });
  }

  async summary(tenantId: number) {
    const getCount = async (table: any) => {
      const result = await db.select({ count: sql<number>`count(*)` }).from(table).where(eq(table.tenantId, tenantId));
      return (result as any[])[0]?.count ?? 0;
    };

    return {
      contacts: await getCount(contacts),
      companies: await getCount(companies),
      deals: await getCount(deals),
      tasks: await getCount(tasks),
    };
  }

  async getPipelineStages(tenantId: number, pipelineId: number) {
    const [pipeline] = await db.select().from(pipelines)
      .where(and(eq(pipelines.id, pipelineId), eq(pipelines.tenantId, tenantId))).limit(1);
    if (!pipeline) throw new NotFoundException("Pipeline not found");

    return await db.select().from(pipelineStages)
      .where(eq(pipelineStages.pipelineId, pipelineId))
      .orderBy(pipelineStages.order);
  }

  async getActivities(tenantId: number, limit = 50) {
    const result = await db.select({
      id: activities.id, type: activities.type, description: activities.description,
      entityType: activities.entityType, entityId: activities.entityId,
      createdAt: activities.createdAt,
    }).from(activities).where(eq(activities.tenantId, tenantId))
      .orderBy(desc(activities.createdAt)).limit(limit);
    return result;
  }

  private async logActivity(tenantId: number, userId: number | undefined, type: string, entityType: string, entityId: number, description: string) {
    if (!userId) return;
    await db.insert(activities).values({ tenantId, userId, type, entityType, entityId, description });
  }
}

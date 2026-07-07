import { Injectable, NotFoundException } from "@nestjs/common";
import { db, contacts, companies, deals, tasks } from "@crm/db";
import { eq, and, sql } from "drizzle-orm";
import { AuditService } from "../common/audit.service";

const TABLES = { contacts, companies, deals, tasks } as const;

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

    const result = await db.insert(table).values({ ...data, tenantId }).returning();
    const record = (result as any[])[0];

    await this.audit.log({
      tenantId, userId, action: "create", entityType: entity,
      entityId: record?.id, newValue: data,
    });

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
}

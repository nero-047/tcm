import { Injectable } from "@nestjs/common";
import { db, auditLogs } from "@crm/db";

@Injectable()
export class AuditService {
  async log(params: {
    tenantId: number;
    userId?: number;
    action: string;
    entityType: string;
    entityId?: number;
    oldValue?: unknown;
    newValue?: unknown;
  }) {
    await db.insert(auditLogs).values({
      tenantId: params.tenantId,
      userId: params.userId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      oldValue: params.oldValue as Record<string, unknown> | null,
      newValue: params.newValue as Record<string, unknown> | null,
    });
  }
}

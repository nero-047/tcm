import { pgTable, serial, integer, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { tenants } from "../tenants";
import { contacts } from "./contacts";
import { companies } from "./companies";
import { pipelineStages } from "./pipelines";

export const deals = pgTable("deals", {
  id: serial("id").primaryKey(),
  tenantId: integer("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  value: numeric("value"),
  stageId: integer("stage_id").notNull().references(() => pipelineStages.id),
  contactId: integer("contact_id").references(() => contacts.id),
  companyId: integer("company_id").references(() => companies.id),
  priority: text("priority").default("medium"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

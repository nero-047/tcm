import { pgTable, serial, integer, text, timestamp, date } from "drizzle-orm/pg-core";
import { tenants } from "../tenants";
import { users } from "../users";

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  tenantId: integer("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  assigneeId: integer("assignee_id").references(() => users.id),
  dueDate: date("due_date"),
  status: text("status").notNull().default("todo"),
  priority: text("priority").default("medium"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

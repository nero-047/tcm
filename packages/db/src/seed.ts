import "dotenv/config";
import { db, pool } from "./client";
import {
  users, tenants, memberships, sessions,
  pipelines, pipelineStages,
  contacts, companies, deals, tasks,
} from "./schema";
import { sql } from "drizzle-orm";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding database...");

  await db.execute(sql`TRUNCATE TABLE
    tasks, deals, contacts, companies, pipeline_stages, pipelines,
    memberships, sessions, audit_logs, activities, notes,
    tenants, users
  RESTART IDENTITY CASCADE`);

  const passwordHash = await bcrypt.hash("password123", 12);

  const [admin] = await db.insert(users).values({
    name: "Admin User",
    email: "admin@crm.app",
    passwordHash,
    emailVerifiedAt: new Date(),
  }).returning();
  console.log("  Created admin user:", admin.email);

  const [acme] = await db.insert(tenants).values({
    name: "Acme Corp",
    slug: "acme",
  }).returning();
  console.log("  Created tenant:", acme.name);

  await db.insert(memberships).values({
    userId: admin.id,
    tenantId: acme.id,
    role: "admin",
  });
  console.log("  Added admin to tenant");

  const [pipeline] = await db.insert(pipelines).values({
    tenantId: acme.id,
    name: "Default Pipeline",
    isDefault: true,
  }).returning();

  const stageNames = ["Qualified", "Proposal", "Negotiation", "Closed Won", "Closed Lost"];
  const stageColors = ["#3b82f6", "#f59e0b", "#8b5cf6", "#10b981", "#ef4444"];

  const stages: { id: number; name: string }[] = [];
  for (let i = 0; i < stageNames.length; i++) {
    const [stage] = await db.insert(pipelineStages).values({
      pipelineId: pipeline.id,
      name: stageNames[i]!,
      color: stageColors[i],
      order: i + 1,
    }).returning();
    stages.push(stage);
  }
  console.log("  Created pipeline with", stages.length, "stages");

  const [contact] = await db.insert(contacts).values({
    tenantId: acme.id,
    firstName: "John",
    lastName: "Doe",
    email: "john@example.com",
    phone: "+1-555-0100",
  }).returning();
  console.log("  Created contact:", contact.firstName, contact.lastName);

  const [company] = await db.insert(companies).values({
    tenantId: acme.id,
    name: "TechCorp",
    domain: "techcorp.io",
    industry: "Technology",
  }).returning();
  console.log("  Created company:", company.name);

  await db.insert(deals).values({
    tenantId: acme.id,
    name: "Enterprise License",
    value: "50000",
    stageId: stages[1]!.id,
    contactId: contact.id,
    companyId: company.id,
  }).returning();
  console.log("  Created deal");

  await db.insert(tasks).values({
    tenantId: acme.id,
    title: "Follow up with John",
    assigneeId: admin.id,
    status: "todo",
    priority: "high",
  }).returning();
  console.log("  Created task");

  console.log("\nSeed complete!");
  console.log("  Sign in: admin@crm.app / password123");
  console.log("  Tenant slug: acme");

  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

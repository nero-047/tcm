import { z } from "zod/v4";

export const signUpSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.email(),
  password: z.string().min(8).max(128),
});

export const signInSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const verifyEmailSchema = z.object({
  userId: z.number(),
  otp: z.string().length(6),
});

export const createTenantSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/),
});

export const createContactSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().max(100).optional(),
  email: z.email().optional(),
  phone: z.string().max(20).optional(),
  companyId: z.number().optional(),
});

export const createCompanySchema = z.object({
  name: z.string().min(1).max(200),
  domain: z.string().max(200).optional(),
  industry: z.string().max(100).optional(),
});

export const createDealSchema = z.object({
  name: z.string().min(1).max(200),
  value: z.string().optional(),
  stageId: z.number(),
  contactId: z.number().optional(),
  companyId: z.number().optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
});

export const createTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  assigneeId: z.number().optional(),
  dueDate: z.string().optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
});

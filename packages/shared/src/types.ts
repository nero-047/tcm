export interface User {
  id: number;
  name: string;
  email: string;
  avatarUrl: string | null;
  emailVerifiedAt: string | null;
  createdAt: string;
}

export interface Tenant {
  id: number;
  name: string;
  slug: string;
  logoUrl?: string | null;
}

export interface Membership {
  id: number;
  userId: number;
  tenantId: number;
  role: string;
}

export interface Session {
  id: number;
  userId: number;
  device: string | null;
  ip: string | null;
  createdAt: string;
  expiresAt: string;
  revokedAt: string | null;
}

export interface Pipeline {
  id: number;
  tenantId: number;
  name: string;
  isDefault: boolean;
}

export interface PipelineStage {
  id: number;
  pipelineId: number;
  name: string;
  color: string | null;
  order: number;
}

export interface Contact {
  id: number;
  tenantId: number;
  firstName: string;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  companyId: number | null;
  avatarUrl: string | null;
  createdAt: string;
}

export interface Company {
  id: number;
  tenantId: number;
  name: string;
  domain: string | null;
  industry: string | null;
  logoUrl: string | null;
  createdAt: string;
}

export interface Deal {
  id: number;
  tenantId: number;
  name: string;
  value: string | null;
  stageId: number;
  contactId: number | null;
  companyId: number | null;
  priority: string;
  createdAt: string;
}

export interface Task {
  id: number;
  tenantId: number;
  title: string;
  description: string | null;
  assigneeId: number | null;
  dueDate: string | null;
  status: string;
  priority: string;
  createdAt: string;
}

export interface Note {
  id: number;
  tenantId: number;
  userId: number | null;
  entityType: string;
  entityId: number;
  content: string;
  createdAt: string;
}

export interface Activity {
  id: number;
  tenantId: number;
  userId: number | null;
  entityType: string;
  entityId: number;
  type: string;
  description: string | null;
  createdAt: string;
}

export interface DashboardSummary {
  contacts: number;
  companies: number;
  deals: number;
  tasks: number;
}

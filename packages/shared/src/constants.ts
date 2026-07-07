export const APP_NAME = "CRM";

export const ROLES = {
  ADMIN: "admin",
  MEMBER: "member",
} as const;

export const DEAL_PRIORITY = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
} as const;

export const TASK_STATUS = {
  TODO: "todo",
  IN_PROGRESS: "in_progress",
  DONE: "done",
} as const;

export const ACTIVITY_TYPES = {
  NOTE_ADDED: "note_added",
  DEAL_STAGE_CHANGED: "deal_stage_changed",
  CONTACT_CREATED: "contact_created",
  COMPANY_CREATED: "company_created",
  TASK_CREATED: "task_created",
  TASK_STATUS_CHANGED: "task_status_changed",
} as const;

import { apiClient } from "./api-client";

export interface Summary {
  contacts: number;
  companies: number;
  deals: number;
  tasks: number;
}

export interface Activity {
  id: number;
  type: string;
  description: string;
  entityType: string;
  entityId: number;
  createdAt: string;
}

export function getSummary(slug: string) {
  return apiClient.get<Summary>(`/api/v1/${slug}/dashboard/summary`).then((r) => r.data);
}

export function getActivities(slug: string) {
  return apiClient.get<Activity[]>(`/api/v1/${slug}/activities`).then((r) => r.data);
}

export function getPipelineStages(slug: string, pipelineId: number) {
  return apiClient.get<any[]>(`/api/v1/${slug}/pipelines/${pipelineId}/stages`).then((r) => r.data);
}

export function listEntities<T>(slug: string, entity: string) {
  return apiClient.get<T[]>(`/api/v1/${slug}/${entity}`).then((r) => r.data);
}

export function getEntity<T>(slug: string, entity: string, id: number) {
  return apiClient.get<T>(`/api/v1/${slug}/${entity}/${id}`).then((r) => r.data);
}

export function createEntity<T>(slug: string, entity: string, data: Record<string, unknown>) {
  return apiClient.post<T>(`/api/v1/${slug}/${entity}`, data).then((r) => r.data);
}

export function updateEntity<T>(slug: string, entity: string, id: number, data: Record<string, unknown>) {
  return apiClient.put<T>(`/api/v1/${slug}/${entity}/${id}`, data).then((r) => r.data);
}

export function deleteEntity(slug: string, entity: string, id: number) {
  return apiClient.delete(`/api/v1/${slug}/${entity}/${id}`);
}

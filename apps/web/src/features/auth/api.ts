import { apiClient } from "@/lib/api-client";
import type { User } from "@crm/shared";

export async function signIn(email: string, password: string) {
  const { data } = await apiClient.post("/api/v1/auth/sign-in", {
    email,
    password,
  });
  if (typeof window !== "undefined") {
    localStorage.setItem("accessToken", data.accessToken);
  }
  return data as { accessToken: string; user: User; tenants: { id: number; name: string; slug: string }[] };
}

export async function signUp(name: string, email: string, password: string) {
  const { data } = await apiClient.post("/api/v1/auth/sign-up", {
    name,
    email,
    password,
  });
  return data as { user: User };
}

export async function getMe() {
  const { data } = await apiClient.get("/api/v1/auth/me");
  return data as { user: User; tenants: { id: number; name: string; slug: string }[] };
}

export async function signOut() {
  localStorage.removeItem("accessToken");
  await apiClient.post("/api/v1/auth/sign-out");
}

"use client";

import { useAuth } from "@/features/auth/hooks";

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>
      <p>Welcome, {user?.name}.</p>
    </div>
  );
}

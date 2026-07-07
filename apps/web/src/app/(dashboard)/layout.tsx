"use client";

import Link from "next/link";
import { useAuth } from "@/features/auth/hooks";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: "📊" },
  { label: "Deals", href: "/deals", icon: "💰" },
  { label: "Contacts", href: "/contacts", icon: "👤" },
  { label: "Companies", href: "/companies", icon: "🏢" },
  { label: "Tasks", href: "/tasks", icon: "✅" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, signOut } = useAuth();

  return (
    <div className="flex h-screen">
      <aside className="flex w-64 flex-col border-r bg-gray-50 p-4">
        <div className="mb-6 text-lg font-bold">CRM</div>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={`/app/{tenantSlug}${item.href}`}
              className="flex items-center gap-2 rounded px-3 py-2 hover:bg-gray-200"
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="mt-auto border-t pt-4">
          <div className="mb-2 text-sm text-gray-500">{user?.email}</div>
          <button
            onClick={() => signOut()}
            className="text-sm text-red-600 hover:underline"
          >
            Sign Out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-6">{children}</main>
    </div>
  );
}

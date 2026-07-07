import { create } from "zustand";
import type { User, Tenant } from "@crm/shared";

interface AuthState {
  user: User | null;
  tenants: Tenant[];
  setUser: (user: User | null) => void;
  setTenants: (tenants: Tenant[]) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  tenants: [],
  setUser: (user) => set({ user }),
  setTenants: (tenants) => set({ tenants }),
  reset: () => set({ user: null, tenants: [] }),
}));

"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import * as api from "./api";

export function useAuth() {
  const { user, tenants, setUser, setTenants, reset } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { isLoading } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      try {
        const data = await api.getMe();
        setUser(data.user);
        setTenants(data.tenants);
        return data;
      } catch {
        reset();
        return null;
      }
    },
    retry: false,
  });

  const signInMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      api.signIn(email, password),
    onSuccess: (data) => {
      setUser(data.user);
      setTenants(data.tenants);
      queryClient.invalidateQueries({ queryKey: ["auth"] });
      router.push(data.tenants[0] ? `/app/${data.tenants[0].slug}/dashboard` : "/setup");
    },
  });

  const signUpMutation = useMutation({
    mutationFn: ({
      name,
      email,
      password,
    }: {
      name: string;
      email: string;
      password: string;
    }) => api.signUp(name, email, password),
  });

  const signOutMutation = useMutation({
    mutationFn: api.signOut,
    onSuccess: () => {
      reset();
      queryClient.clear();
      router.push("/auth/sign-in");
    },
  });

  return {
    user,
    tenants,
    isLoading,
    signIn: signInMutation.mutateAsync,
    signUp: signUpMutation.mutateAsync,
    signOut: signOutMutation.mutate,
    isSigningIn: signInMutation.isPending,
    isSigningUp: signUpMutation.isPending,
  };
}

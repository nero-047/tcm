"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signInSchema } from "@crm/shared";
import { useAuth } from "@/features/auth/hooks";

export default function SignInPage() {
  const { signIn, isSigningIn } = useAuth();
  const form = useForm({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <form
      onSubmit={form.handleSubmit((data) => signIn(data))}
      className="flex flex-col gap-4"
    >
      <h1 className="text-2xl font-bold">Sign In</h1>
      <input
        {...form.register("email")}
        placeholder="Email"
        className="rounded border px-3 py-2"
      />
      <input
        {...form.register("password")}
        type="password"
        placeholder="Password"
        className="rounded border px-3 py-2"
      />
      <button
        type="submit"
        disabled={isSigningIn}
        className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {isSigningIn ? "Signing in..." : "Sign In"}
      </button>
    </form>
  );
}

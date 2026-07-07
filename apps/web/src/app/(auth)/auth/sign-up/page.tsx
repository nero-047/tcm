"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signUpSchema } from "@crm/shared";
import { useAuth } from "@/features/auth/hooks";

export default function SignUpPage() {
  const { signUp, isSigningUp } = useAuth();
  const form = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  return (
    <form
      onSubmit={form.handleSubmit((data) => signUp(data))}
      className="flex flex-col gap-4"
    >
      <h1 className="text-2xl font-bold">Create Account</h1>
      <input
        {...form.register("name")}
        placeholder="Name"
        className="rounded border px-3 py-2"
      />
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
        disabled={isSigningUp}
        className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {isSigningUp ? "Creating..." : "Create Account"}
      </button>
    </form>
  );
}

"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function VerifyForm() {
  const params = useSearchParams();
  const userId = params.get("userId");

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Verify Email</h1>
      <p className="text-gray-500">
        Check your email for the verification code.
      </p>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyForm />
    </Suspense>
  );
}

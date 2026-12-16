
"use client";

import { useActionState } from "react";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { requestPasswordReset } from "@/app/actions/auth";

export function ForgotForm() {
  const [state, action, pending] = useActionState(
    requestPasswordReset,
    null
  );

  return (
    <form action={action} className="space-y-4">
      {state && (
        <div
          role="alert"
          className={`flex items-start gap-2.5 rounded-[10px] border px-3.5 py-2.5 text-sm ${
            state.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {state.ok ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{state.message}</span>
        </div>
      )}

      <div>
        <Label htmlFor="loginId">Student ID</Label>
        <Input
          id="loginId"
          name="loginId"
          placeholder="AU25CS001"
          autoComplete="username"
          required
        />
      </div>

      <Button className="w-full" size="lg" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        {pending ? "Sending reset link..." : "Send reset link"}
      </Button>
    </form>
  );
}

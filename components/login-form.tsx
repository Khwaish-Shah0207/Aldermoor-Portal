"use client";

import { useActionState } from "react";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { login, demoLogin } from "@/app/actions/auth";

function Notice({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  const Icon = ok ? CheckCircle2 : AlertCircle;

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-[10px] border px-3.5 py-2.5 text-sm ${
        ok
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

export function LoginForm({
  portal,
  notice,
}: {
  portal: "student" | "admin";
  notice?: { ok: boolean; text: string };
}) {
  const [state, action, pending] = useActionState(login, null);
  const [demoState, demoAction, demoPending] = useActionState(demoLogin, null);

  return (
    <div className="space-y-5">

      {/* Demo Login */}
      <form action={demoAction}>
        <input type="hidden" name="portal" value={portal} />

        <Button
          type="submit"
          className="w-full"
          size="lg"
          variant="outline"
          disabled={demoPending || pending}
        >
          {demoPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {demoPending ? "Opening demo portal..." : "Demo Login"}
        </Button>
      </form>

      {demoState && !demoState.ok && (
        <Notice ok={false}>{demoState.message}</Notice>
      )}

      {/* OR Divider */}
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-stroke" />
        <span className="text-xs font-medium uppercase tracking-wider text-body">
          OR
        </span>
        <div className="h-px flex-1 bg-stroke" />
      </div>

      {/* Normal Login */}
      <form action={action} className="space-y-4">
        <input type="hidden" name="portal" value={portal} />

        {notice && !state && (
          <Notice ok={notice.ok}>{notice.text}</Notice>
        )}

        {state && !state.ok && (
          <Notice ok={false}>{state.message}</Notice>
        )}

        <div>
          <Label htmlFor="loginId">
            {portal === "admin" ? "Admin ID" : "Student ID"}
          </Label>
          <Input
            id="loginId"
            name="loginId"
            autoComplete="username"
            placeholder={portal === "admin" ? "ADMIN01" : "AU25CS001"}
            required
          />
        </div>

        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>

        <Button
          type="submit"
          className="w-full"
          size="lg"
          disabled={pending || demoPending}
        >
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          {pending ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </div>
  );
}
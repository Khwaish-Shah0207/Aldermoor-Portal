"use client";
import { useActionState } from "react";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { login, requestPasswordReset, setNewPassword } from "@/app/actions/auth";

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
      <Icon className="mt-0.5 h-4 w-4 shrink-0" /> <span>{children}</span>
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
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="portal" value={portal} />
      {notice && !state && <Notice ok={notice.ok}>{notice.text}</Notice>}
      {state && !state.ok && <Notice ok={false}>{state.message}</Notice>}
      <div>
        <Label htmlFor="loginId">{portal === "admin" ? "Admin ID" : "Student ID"}</Label>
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
      <Button className="w-full" size="lg" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, null);
  return (
    <form action={action} className="space-y-4">
      {state && <Notice ok={state.ok}>{state.message}</Notice>}
      <div>
        <Label htmlFor="loginId">Student ID</Label>
        <Input id="loginId" name="loginId" required placeholder="AU25CS001" />
      </div>
      <Button className="w-full" size="lg" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />} Send reset link
      </Button>
    </form>
  );
}

export function ResetForm() {
  const [state, action, pending] = useActionState(setNewPassword, null);
  return (
    <form action={action} className="space-y-4">
      {state && !state.ok && <Notice ok={false}>{state.message}</Notice>}
      <div>
        <Label htmlFor="password">New password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
        />
        <p className="mt-1.5 text-xs text-body">
          At least 8 characters, with a letter and a number.
        </p>
      </div>
      <div>
        <Label htmlFor="confirm">Confirm password</Label>
        <Input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
        />
      </div>
      <Button className="w-full" size="lg" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />} Update password
      </Button>
    </form>
  );
}

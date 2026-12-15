import Link from "next/link";
import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth-layout";
import { LoginForm } from "@/components/login-form";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Student sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; reset?: string }> }) {
  const sp = await searchParams;
  const me = await getCurrentUser();
  if (me?.status === "active") redirect(me.role === "admin" ? "/admin" : "/student");
  const notice = sp.reset
    ? { ok: true, text: "Password updated. Sign in with your new password." }
    : sp.error === "suspended"
    ? { ok: false, text: "This account is suspended. Please contact the university office." }
    : sp.error
    ? { ok: false, text: "We could not load your profile. Please contact the university office." }
    : undefined;
  return (
    <AuthLayout
      title="Student sign in"
      subtitle="Use your student ID and password."
      footer={
        <>
          <p><Link className="font-semibold text-heading hover:text-brand hover:underline" href="/forgot-password">Forgot password?</Link></p>
          <p>University staff? <Link className="font-semibold text-heading hover:text-brand hover:underline" href="/admin/login">Admin sign in</Link></p>
        </>
      }
    >
      <LoginForm portal="student" notice={notice} />
      <div className="mt-5 rounded-[10px] border border-stroke bg-surface/70 px-4 py-3 text-xs text-body">
        <p className="font-semibold text-heading">Demo Student Login</p>
        <p className="mt-1">User ID: <span className="font-medium text-heading">AU25CS001</span></p>
        <p>Password: <span className="font-medium text-heading">Student@123</span></p>
      </div>
    </AuthLayout>
  );
}

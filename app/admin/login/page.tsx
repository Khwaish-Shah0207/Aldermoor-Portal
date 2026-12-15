import Link from "next/link";
import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth-layout";
import { LoginForm } from "@/components/login-form";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin sign in" };

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams;
  const me = await getCurrentUser();
  if (me?.status === "active") redirect(me.role === "admin" ? "/admin" : "/student");
  return (
    <AuthLayout
      title="Administration sign in"
      subtitle="Restricted to authorised university staff."
      footer={<p>Student? <Link className="font-semibold text-heading hover:text-brand hover:underline" href="/login">Student sign in</Link></p>}
    >
      <LoginForm portal="admin" notice={sp.error ? { ok: false, text: "This account cannot access the admin portal." } : undefined} />
      <div className="mt-5 rounded-[10px] border border-stroke bg-surface/70 px-4 py-3 text-xs text-body">
        <p className="font-semibold text-heading">Demo Admin Login</p>
        <p className="mt-1">User ID: <span className="font-medium text-heading">ADMIN01</span></p>
        <p>Password: <span className="font-medium text-heading">Admin@12345</span></p>
      </div>
    </AuthLayout>
  );
}

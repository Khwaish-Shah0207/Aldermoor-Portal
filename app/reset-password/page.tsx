import Link from "next/link";
import { AuthLayout } from "@/components/auth-layout";
import { ResetForm } from "@/components/reset-form";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Choose a new password" };
export const dynamic = "force-dynamic";

export default async function ResetPassword() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return (
    <AuthLayout title="Choose a new password" subtitle="You are signed in only to change your password.">
      {data.user ? (
        <ResetForm />
      ) : (
        <p className="text-sm text-body">
          This reset link is invalid or has expired. <Link className="font-semibold text-heading hover:text-brand hover:underline" href="/forgot-password">Request a new one</Link>.
        </p>
      )}
    </AuthLayout>
  );
}

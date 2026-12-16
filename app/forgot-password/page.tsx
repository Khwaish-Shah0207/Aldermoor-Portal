import Link from "next/link";
import { AuthLayout } from "@/components/auth-layout";
import { ForgotForm } from "@/components/forgot-form";

export const metadata = { title: "Reset password" };

export default function ForgotPassword() {
  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your student ID and we will email a reset link to your registered address."
      footer={<Link className="font-semibold text-heading hover:text-brand hover:underline" href="/login">Back to sign in</Link>}
    >
      <ForgotForm />
    </AuthLayout>
  );
}

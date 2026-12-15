import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import { requireStudent } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { PayButtons, RetryButton } from "@/components/payment-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { PageHeader } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";
import { formatDateTime, formatINR } from "@/lib/utils";

export const metadata = { title: "Payment" };

export default async function Checkout({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { student } = await requireStudent();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data: p } = await createAdminClient().from("payments").select("*").eq("id", id).eq("student_id", student.id).maybeSingle();
  if (!p) notFound();

  return (
    <PortalEnter className="mx-auto max-w-xl">
      <PageHeader title="Payment" description="Simulated payment gateway" />
      <Card>
        <CardHeader><CardTitle>Order summary</CardTitle><StatusBadge status={p.status} /></CardHeader>
        <CardContent className="space-y-5">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-body">Description</dt><dd className="text-right font-semibold text-heading">{p.description}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-body">Transaction ID</dt><dd className="font-mono text-xs text-heading">{p.transaction_id}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-body">Created</dt><dd className="text-heading">{formatDateTime(p.created_at)}</dd></div>
            <div className="flex justify-between border-t border-stroke pt-3 text-base"><dt className="font-medium text-heading">Amount payable</dt><dd className="font-semibold text-heading">{formatINR(p.amount)}</dd></div>
          </dl>

          {p.status === "initiated" && (
            <>
              <div className="flex gap-2.5 rounded-[10px] border border-brand/25 bg-cream/70 p-3.5 text-xs text-heading">
                <ShieldAlert className="h-4 w-4 shrink-0 text-brand" />
                This is a demonstration gateway. No card details are collected and no money is charged. Choose an outcome to simulate.
              </div>
              <PayButtons paymentId={p.id} />
            </>
          )}
          {p.status === "success" && (
            <div className="space-y-4 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <p className="font-semibold text-emerald-800">Payment successful</p>
              <div className="flex justify-center gap-2">
                <Button asChild><Link href={`/student/payments/receipt/${p.id}`}>View receipt</Link></Button>
                <Button asChild variant="outline"><Link href="/student/payments">All transactions</Link></Button>
              </div>
            </div>
          )}
          {p.status === "failed" && (
            <div className="space-y-4 text-center">
              <XCircle className="mx-auto h-10 w-10 text-red-600" />
              <p className="font-semibold text-red-700">Payment failed</p>
              <p className="text-sm text-body">Your request is saved. You can try again; nothing was charged.</p>
              <div className="flex justify-center gap-2">
                <RetryButton paymentId={p.id} />
                <Button asChild variant="outline"><Link href="/student/payments">Back</Link></Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </PortalEnter>
  );
}

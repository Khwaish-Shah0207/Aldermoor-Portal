import Link from "next/link";
import { requireStudent } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, Table, Td, Th } from "@/components/ui/table";
import { PageHeader, Stat } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";
import { formatDateTime, formatINR } from "@/lib/utils";

export const metadata = { title: "Payments" };

export default async function Payments() {
  const { student } = await requireStudent();
  const { data } = await createAdminClient().from("payments").select("*").eq("student_id", student.id).order("created_at", { ascending: false });
  const list = data ?? [];
  const paid = list.filter((p) => p.status === "success").reduce((s, p) => s + Number(p.amount), 0);

  return (
    <PortalEnter>
      <PageHeader title="Payments" description="Transaction history for simulated fee payments." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Total paid" value={formatINR(paid)} tone="green" />
        <Stat label="Awaiting payment" value={list.filter((p) => p.status === "initiated").length} tone="amber" />
        <Stat label="Failed attempts" value={list.filter((p) => p.status === "failed").length} tone="red" />
      </div>
      <Card>
        <CardHeader><CardTitle>Transactions</CardTitle></CardHeader>
        {list.length === 0 ? (
          <EmptyState title="No transactions yet" hint="Payments appear here after you register for a re-examination or apply for a service." />
        ) : (
          <Table>
            <thead><tr><Th>Transaction ID</Th><Th>Description</Th><Th>Amount</Th><Th>Date</Th><Th>Status</Th><Th><span className="sr-only">Actions</span></Th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id}>
                  <Td className="font-mono text-xs">{p.transaction_id}</Td>
                  <Td>{p.description}</Td>
                  <Td className="font-medium">{formatINR(p.amount)}</Td>
                  <Td>{formatDateTime(p.created_at)}</Td>
                  <Td><StatusBadge status={p.status} /></Td>
                  <Td>
                    {p.status === "success" && <Button asChild size="sm" variant="outline"><Link href={`/student/payments/receipt/${p.id}`}>Receipt</Link></Button>}
                    {p.status === "initiated" && <Button asChild size="sm"><Link href={`/student/payments/checkout/${p.id}`}>Pay now</Link></Button>}
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </PortalEnter>
  );
}

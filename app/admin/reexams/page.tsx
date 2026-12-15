import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { EmptyState, Table, Td, Th } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";
import { formatDate, formatINR } from "@/lib/utils";

export const metadata = { title: "Re-examination management" };

type Row = {
  id: string; reference_no: string; status: string; total_fee: number; created_at: string;
  students: { student_id: string; programme_id: string; users: { full_name: string } };
  payments: { transaction_id: string; status: string } | null;
  reexam_items: { subjects: { code: string; name: string } }[];
};

export default async function AdminReexams({ searchParams }: { searchParams: Promise<{ q?: string; programme?: string; payment?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const db = createAdminClient();
  const { data: programmes } = await db.from("programmes").select("id, name").order("code");
  const { data } = await db
    .from("reexam_registrations")
    .select("id, reference_no, status, total_fee, created_at, students(student_id, programme_id, users(full_name)), payments!reexam_registrations_payment_id_fkey(transaction_id, status), reexam_items(subjects(code, name))")
    .order("created_at", { ascending: false })
    .limit(300);
  const q = (sp.q ?? "").trim().toLowerCase();
  const list = ((data ?? []) as unknown as Row[]).filter((r) =>
    (!q || r.students.student_id.toLowerCase().includes(q) || r.students.users.full_name.toLowerCase().includes(q) || r.reference_no.toLowerCase().includes(q)) &&
    (!sp.programme || r.students.programme_id === sp.programme) &&
    (!sp.payment || (r.payments?.status ?? "initiated") === sp.payment)
  );
  return (
    <PortalEnter>
      <PageHeader title="Re-examination registrations" description={`${list.length} registration${list.length === 1 ? "" : "s"}`} />
      <Card>
        <form className="flex flex-wrap gap-3 border-b border-stroke p-4">
          <Input name="q" defaultValue={sp.q ?? ""} placeholder="Student ID, name or reference" className="max-w-xs" />
          <Select name="programme" defaultValue={sp.programme ?? ""} className="max-w-xs"><option value="">All programmes</option>{(programmes ?? []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
          <Select name="payment" defaultValue={sp.payment ?? ""} className="max-w-[11rem]"><option value="">Any payment status</option><option value="success">Paid</option><option value="initiated">Awaiting payment</option><option value="failed">Payment failed</option></Select>
          <Button type="submit">Filter</Button>
          <Button asChild variant="ghost"><Link href="/admin/reexams">Clear</Link></Button>
        </form>
        {list.length === 0 ? <EmptyState title="No registrations match" /> : (
          <Table>
            <thead><tr><Th>Reference</Th><Th>Student</Th><Th>Subjects</Th><Th>Fee</Th><Th>Payment</Th><Th>Transaction</Th><Th>Registration</Th><Th>Date</Th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <Td className="font-mono text-xs font-semibold">{r.reference_no}</Td>
                  <Td>{r.students.users.full_name}<p className="font-mono text-xs text-body">{r.students.student_id}</p></Td>
                  <Td>{r.reexam_items.map((i) => <div key={i.subjects.code} className="text-xs">{i.subjects.code} · {i.subjects.name}</div>)}</Td>
                  <Td>{formatINR(r.total_fee)}</Td>
                  <Td><StatusBadge status={r.payments?.status ?? "initiated"} /></Td>
                  <Td className="font-mono text-xs">{r.payments?.transaction_id ?? "—"}</Td>
                  <Td><StatusBadge status={r.status} /></Td>
                  <Td>{formatDate(r.created_at)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </PortalEnter>
  );
}

import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { setApplicationStatus } from "@/app/actions/admin";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { EmptyState, Table, Td, Th } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";
import { formatDate, formatINR } from "@/lib/utils";

export const metadata = { title: "Photocopy & revaluation" };

type Row = { id: string; reference_no: string; fee: number; status: string; created_at: string; students: { student_id: string; users: { full_name: string } }; results: { subjects: { code: string; name: string } } };

async function Section({ kind, title }: { kind: "photocopy" | "revaluation"; title: string }) {
  const { data } = await createAdminClient()
    .from(`${kind}_applications`)
    .select("id, reference_no, fee, status, created_at, students(student_id, users(full_name)), results(subjects(code, name))")
    .order("created_at", { ascending: false })
    .limit(100);
  const list = (data ?? []) as unknown as Row[];
  return (
    <Card>
      <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
      {list.length === 0 ? <EmptyState title="No applications" /> : (
        <Table>
          <thead><tr><Th>Reference</Th><Th>Student</Th><Th>Subject</Th><Th>Fee</Th><Th>Applied</Th><Th>Status</Th><Th>Update</Th></tr></thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <Td className="font-mono text-xs">{a.reference_no}</Td>
                <Td>{a.students.users.full_name}<p className="font-mono text-xs text-body">{a.students.student_id}</p></Td>
                <Td>{a.results.subjects.code} · {a.results.subjects.name}</Td>
                <Td>{formatINR(a.fee)}</Td><Td>{formatDate(a.created_at)}</Td>
                <Td><StatusBadge status={a.status} /></Td>
                <Td>
                  {a.status === "pending_payment" ? <span className="text-xs text-body">Awaiting payment</span> : (
                    <ActionForm action={setApplicationStatus} className="flex gap-2">
                      <input type="hidden" name="id" value={a.id} /><input type="hidden" name="kind" value={kind} />
                      <Select name="status" defaultValue={a.status === "submitted" ? "in_progress" : a.status} className="h-8 w-36 text-xs" aria-label="New status">
                        <option value="in_progress">In progress</option><option value="completed">Completed</option><option value="rejected">Rejected</option>
                      </Select>
                      <SubmitButton size="sm" variant="outline">Save</SubmitButton>
                    </ActionForm>
                  )}
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Card>
  );
}

export default async function Applications() {
  await requireAdmin();
  return (
    <PortalEnter>
      <PageHeader title="Photocopy & revaluation" description="Paid applications can be progressed here." />
      <div className="space-y-6">
        <Section kind="photocopy" title="Photocopy applications" />
        <Section kind="revaluation" title="Revaluation applications" />
      </div>
    </PortalEnter>
  );
}

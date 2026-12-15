import Link from "next/link";
import { requireStudent } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPublishedResults } from "@/lib/queries";
import { FEES } from "@/lib/fees";
import { applyPhotocopy, applyRevaluation } from "@/app/actions/student";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label, Select } from "@/components/ui/input";
import { EmptyState, Table, Td, Th } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { formatDate, formatINR } from "@/lib/utils";

/** Shared page for the two bonus applications. */
export async function ServicePage({ kind }: { kind: "photocopy" | "revaluation" }) {
  const { student } = await requireStudent();
  const table = kind === "photocopy" ? "photocopy_applications" : "revaluation_applications";
  const fee = kind === "photocopy" ? FEES.photocopyPerSubject : FEES.revaluationPerSubject;
  const label = kind === "photocopy" ? "Photocopy of answer script" : "Revaluation";
  const [rows, apps] = await Promise.all([
    getPublishedResults(student.id),
    createAdminClient().from(table).select("id, result_id, reference_no, fee, status, payment_id, created_at, results(subjects(code, name))").eq("student_id", student.id).order("created_at", { ascending: false }),
  ]);
  const list = apps.data ?? [];
  const taken = new Set(list.map((a) => a.result_id as string));
  const available = rows.filter((r) => !taken.has(r.id));

  return (
    <>
      <PageHeader title={label} description={`Fee: ${formatINR(fee)} per subject. Available for published results only.`} />
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2 lg:self-start">
          <CardHeader><CardTitle>New application</CardTitle></CardHeader>
          <CardContent>
            {available.length === 0 ? (
              <p className="text-sm text-body">No subjects available. You have applied for every published subject, or no results are published yet.</p>
            ) : (
              <ActionForm action={kind === "photocopy" ? applyPhotocopy : applyRevaluation} className="space-y-4">
                <div>
                  <Label htmlFor="resultId">Subject</Label>
                  <Select id="resultId" name="resultId" required defaultValue="">
                    <option value="" disabled>Select a subject</option>
                    {available.map((r) => <option key={r.id} value={r.id}>{r.subjects.code} · {r.subjects.name} ({r.academic_terms.name.split(" ")[0]} {r.academic_terms.semester_number})</option>)}
                  </Select>
                </div>
                <p className="text-xs text-body">You will be taken to the simulated payment page next.</p>
                <SubmitButton pendingText="Creating…">Continue to payment</SubmitButton>
              </ActionForm>
            )}
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader><CardTitle>Your applications</CardTitle></CardHeader>
          {list.length === 0 ? <EmptyState title="No applications yet" /> : (
            <Table>
              <thead><tr><Th>Reference</Th><Th>Subject</Th><Th>Fee</Th><Th>Applied</Th><Th>Status</Th><Th><span className="sr-only">Actions</span></Th></tr></thead>
              <tbody>
                {list.map((a) => {
                  const s = (a.results as unknown as { subjects: { code: string; name: string } }).subjects;
                  return (
                    <tr key={a.id}>
                      <Td className="font-mono text-xs">{a.reference_no}</Td>
                      <Td>{s.code} · {s.name}</Td>
                      <Td>{formatINR(a.fee)}</Td>
                      <Td>{formatDate(a.created_at)}</Td>
                      <Td><StatusBadge status={a.status} /></Td>
                      <Td>{a.status === "pending_payment" && a.payment_id && <Button asChild size="sm"><Link href={`/student/payments/checkout/${a.payment_id}`}>Pay</Link></Button>}</Td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </Card>
      </div>
    </>
  );
}

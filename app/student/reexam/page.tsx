import Link from "next/link";
import { requireStudent } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPublishedResults } from "@/lib/queries";
import { FEES } from "@/lib/fees";
import { cancelReexam } from "@/app/actions/student";
import { ConfirmAction } from "@/components/action-form";
import { ReexamPicker } from "@/components/reexam-picker";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, Table, Td, Th } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";
import { formatDate, formatINR } from "@/lib/utils";

export const metadata = { title: "Re-examination" };

export default async function Reexam() {
  const { student } = await requireStudent();
  const db = createAdminClient();
  const [rows, items, regs] = await Promise.all([
    getPublishedResults(student.id),
    db.from("reexam_items").select("subject_id").eq("student_id", student.id),
    db.from("reexam_registrations")
      .select("id, reference_no, status, total_fee, created_at, payment_id, reexam_items(subjects(code, name))")
      .eq("student_id", student.id)
      .order("created_at", { ascending: false }),
  ]);
  const registered = new Set((items.data ?? []).map((i) => i.subject_id));
  const eligible = rows
    .filter((r) => r.result_status === "fail" && !registered.has(r.subject_id))
    .map((r) => ({ subject_id: r.subject_id, code: r.subjects.code, name: r.subjects.name, marks: r.marks, term: r.academic_terms.name, fee: FEES.reexamPerSubject }));
  const history = regs.data ?? [];

  return (
    <PortalEnter>
      <PageHeader title="Re-examination" description={`Fee: ${formatINR(FEES.reexamPerSubject)} per subject. Each subject can be registered once.`} />
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Eligible subjects</CardTitle></CardHeader>
          {eligible.length ? (
            <ReexamPicker items={eligible} />
          ) : (
            <EmptyState title="No subjects are eligible right now" hint="Subjects you failed appear here until you register for them." />
          )}
        </Card>

        <Card>
          <CardHeader><CardTitle>Registration history</CardTitle></CardHeader>
          {history.length === 0 ? (
            <EmptyState title="No registrations yet" />
          ) : (
            <Table>
              <thead><tr><Th>Reference</Th><Th>Subjects</Th><Th>Fee</Th><Th>Date</Th><Th>Status</Th><Th><span className="sr-only">Actions</span></Th></tr></thead>
              <tbody>
                {history.map((r) => {
                  const subs = (r.reexam_items as unknown as { subjects: { code: string; name: string } }[]) ?? [];
                  return (
                    <tr key={r.id}>
                      <Td className="font-mono text-xs font-semibold">{r.reference_no}</Td>
                      <Td>{subs.map((s) => s.subjects.code).join(", ")}</Td>
                      <Td>{formatINR(r.total_fee)}</Td>
                      <Td>{formatDate(r.created_at)}</Td>
                      <Td><StatusBadge status={r.status} /></Td>
                      <Td>
                        {r.status === "pending_payment" && r.payment_id && (
                          <div className="flex gap-2">
                            <Button asChild size="sm"><Link href={`/student/payments/checkout/${r.payment_id}`}>Continue payment</Link></Button>
                            <ConfirmAction action={cancelReexam} hidden={{ id: r.id }} title="Cancel this registration?" description="The subjects will become available for registration again." trigger="Cancel" confirmLabel="Cancel registration" variant="destructive" />
                          </div>
                        )}
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </Card>
        <CardContent className="px-0 text-xs text-body">Payments in this portal are simulated. No real money moves and no card details are collected.</CardContent>
      </div>
    </PortalEnter>
  );
}

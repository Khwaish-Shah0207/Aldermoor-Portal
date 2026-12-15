import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { setStudentStatus } from "@/app/actions/admin";
import { ConfirmAction } from "@/components/action-form";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";
import { gpa } from "@/lib/grades";
import { formatDate } from "@/lib/utils";

export default async function StudentDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = createAdminClient();
  const { data: s } = await db.from("students").select("*, programmes(name, departments(name)), users(id, full_name, email, status)").eq("id", id).maybeSingle();
  if (!s) notFound();
  const { data: results } = await db.from("results").select("id, marks, grade, grade_points, result_status, published, subjects(code, name, credits), academic_terms(name, semester_number)").eq("student_id", s.id);
  type R = { id: string; marks: number; grade: string; grade_points: number; result_status: string; published: boolean; subjects: { code: string; name: string; credits: number }; academic_terms: { name: string; semester_number: number } };
  const rows = ((results ?? []) as unknown as R[]).sort((a, b) => a.academic_terms.semester_number - b.academic_terms.semester_number || a.subjects.code.localeCompare(b.subjects.code));
  const u = s.users as { id: string; full_name: string; email: string; status: string };
  const prog = s.programmes as { name: string; departments: { name: string } };
  const fields: [string, React.ReactNode][] = [
    ["Student ID", s.student_id], ["Email", u.email], ["Phone", s.phone ?? "—"], ["Programme", prog.name], ["Department", prog.departments.name],
    ["Semester", s.current_semester], ["Admission year", s.admission_year], ["Date of birth", formatDate(s.date_of_birth)], ["Academic status", s.academic_status],
  ];
  return (
    <PortalEnter>
      <Link href="/admin/students" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-heading hover:text-brand hover:underline"><ArrowLeft className="h-4 w-4" /> All students</Link>
      <PageHeader title={u.full_name} description={`${s.student_id} · account ${u.status}`}>
        {u.status === "active"
          ? <ConfirmAction action={setStudentStatus} hidden={{ userId: u.id, status: "suspended" }} title="Suspend this account?" description="The student will be signed out on their next request and cannot log in until reactivated." trigger="Suspend account" confirmLabel="Suspend" variant="destructive" />
          : <ConfirmAction action={setStudentStatus} hidden={{ userId: u.id, status: "active" }} title="Reactivate this account?" description="The student will be able to sign in again." trigger="Reactivate account" confirmLabel="Reactivate" />}
      </PageHeader>
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
          <CardContent><dl className="grid gap-x-6 gap-y-4 sm:grid-cols-3">{fields.map(([k, v]) => <div key={k}><dt className="text-xs uppercase tracking-wider text-body">{k}</dt><dd className="mt-0.5 text-sm font-semibold text-heading">{v}</dd></div>)}</dl></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Results (including drafts)</CardTitle><span className="text-sm font-medium text-body">Published CGPA {rows.some((r) => r.published) ? gpa(rows.filter((r) => r.published)).toFixed(2) : "—"}</span></CardHeader>
          <Table>
            <thead><tr><Th>Term</Th><Th>Subject</Th><Th>Marks</Th><Th>Grade</Th><Th>Result</Th><Th>Visibility</Th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}><Td>{r.academic_terms.name}</Td><Td>{r.subjects.code} · {r.subjects.name}</Td><Td>{r.marks}</Td><Td>{r.grade}</Td><Td><StatusBadge status={r.result_status} /></Td><Td><StatusBadge status={r.published ? "published" : "draft"} /></Td></tr>
              ))}
            </tbody>
          </Table>
        </Card>
      </div>
    </PortalEnter>
  );
}

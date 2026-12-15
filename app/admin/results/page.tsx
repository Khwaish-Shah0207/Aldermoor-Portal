import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { unpublishTerm } from "@/app/actions/admin";
import { ConfirmAction } from "@/components/action-form";
import { ResultsGrid, type Existing } from "@/components/results-grid";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Label, Select } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";

export const metadata = { title: "Result management" };

export default async function AdminResults({ searchParams }: { searchParams: Promise<{ programme?: string; term?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const db = createAdminClient();
  const [{ data: programmes }, { data: terms }] = await Promise.all([
    db.from("programmes").select("id, name").order("code"),
    db.from("academic_terms").select("id, name").order("semester_number"),
  ]);
  const programmeId = (programmes ?? []).find((p) => p.id === sp.programme)?.id;
  const termId = (terms ?? []).find((t) => t.id === sp.term)?.id;

  let grid: React.ReactNode = <EmptyState title="Choose a programme and a term" hint="The mark-entry grid appears here." />;
  let publishedCount = 0;
  if (programmeId && termId) {
    const [{ data: subjects }, { data: students }] = await Promise.all([
      db.from("subjects").select("id, code, name, credits").eq("programme_id", programmeId).eq("term_id", termId).order("code"),
      db.from("students").select("id, student_id, users(full_name)").eq("programme_id", programmeId).order("student_id"),
    ]);
    const ids = (students ?? []).map((s) => s.id);
    const { data: res } = ids.length ? await db.from("results").select("student_id, subject_id, marks, published").eq("term_id", termId).in("student_id", ids) : { data: [] };
    const existing: Existing = {};
    (res ?? []).forEach((r) => { existing[`${r.student_id}_${r.subject_id}`] = { marks: Number(r.marks), published: r.published }; publishedCount += r.published ? 1 : 0; });
    grid = (subjects ?? []).length === 0 ? <EmptyState title="No subjects defined for this term" /> : (
      <ResultsGrid
        key={`${programmeId}-${termId}`}
        programmeId={programmeId} termId={termId} subjects={subjects ?? []} existing={existing}
        students={(students ?? []).map((s) => ({ id: s.id, student_id: s.student_id, name: (s.users as unknown as { full_name: string }).full_name }))}
      />
    );
  }

  return (
    <PortalEnter>
      <PageHeader title="Result management" description="Enter marks, save drafts, then publish. Students only ever see published entries." />
      <Card className="mb-6">
        <form className="flex flex-wrap items-end gap-4 p-4">
          <div className="min-w-56"><Label htmlFor="programme">Programme</Label><Select id="programme" name="programme" defaultValue={programmeId ?? ""} required><option value="" disabled>Select programme</option>{(programmes ?? []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></div>
          <div className="min-w-56"><Label htmlFor="term">Academic term</Label><Select id="term" name="term" defaultValue={termId ?? ""} required><option value="" disabled>Select term</option>{(terms ?? []).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</Select></div>
          <Button type="submit">Load grid</Button>
          {publishedCount > 0 && programmeId && termId && (
            <ConfirmAction action={unpublishTerm} hidden={{ programmeId, termId }} title="Move published results back to draft?" description="Students will immediately stop seeing these results until you publish again." trigger="Unpublish term" confirmLabel="Unpublish" variant="destructive" />
          )}
        </form>
      </Card>
      <Card>
        <CardHeader><CardTitle>Mark entry</CardTitle></CardHeader>
        {grid}
      </Card>
    </PortalEnter>
  );
}

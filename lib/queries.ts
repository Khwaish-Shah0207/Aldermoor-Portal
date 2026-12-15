import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { gpa } from "@/lib/grades";

export type ResultRow = {
  id: string; marks: number; grade: string; grade_points: number; result_status: "pass" | "fail"; term_id: string; subject_id: string;
  subjects: { code: string; name: string; credits: number; max_marks: number };
  academic_terms: { name: string; semester_number: number };
};

/** Published results of one student. Unpublished rows are filtered here AND by RLS for direct API access. */
export async function getPublishedResults(studentId: string) {
  const { data } = await createAdminClient()
    .from("results")
    .select("id, marks, grade, grade_points, result_status, term_id, subject_id, subjects(code, name, credits, max_marks), academic_terms(name, semester_number)")
    .eq("student_id", studentId)
    .eq("published", true);
  const rows = ((data ?? []) as unknown as ResultRow[]).sort(
    (a, b) => a.academic_terms.semester_number - b.academic_terms.semester_number || a.subjects.code.localeCompare(b.subjects.code)
  );
  return rows;
}

export function groupByTerm(rows: ResultRow[]) {
  const map = new Map<string, { term: ResultRow["academic_terms"]; termId: string; rows: ResultRow[]; sgpa: number; credits: number; earned: number }>();
  for (const r of rows) {
    if (!map.has(r.term_id)) map.set(r.term_id, { term: r.academic_terms, termId: r.term_id, rows: [], sgpa: 0, credits: 0, earned: 0 });
    map.get(r.term_id)!.rows.push(r);
  }
  const terms = [...map.values()].sort((a, b) => a.term.semester_number - b.term.semester_number);
  for (const t of terms) {
    t.sgpa = gpa(t.rows);
    t.credits = t.rows.reduce((s, r) => s + r.subjects.credits, 0);
    t.earned = t.rows.filter((r) => r.result_status === "pass").reduce((s, r) => s + r.subjects.credits, 0);
  }
  return { terms, cgpa: gpa(rows) };
}

/** Notices that students may see: published, started, not expired. */
export async function getLiveNotices(opts: { category?: string; limit?: number } = {}) {
  const now = new Date().toISOString();
  let q = createAdminClient()
    .from("notices")
    .select("id, title, body, category, is_important, publish_at, expires_at")
    .eq("status", "published")
    .lte("publish_at", now)
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .order("is_important", { ascending: false })
    .order("publish_at", { ascending: false });
  if (opts.category) q = q.eq("category", opts.category);
  if (opts.limit) q = q.limit(opts.limit);
  const { data } = await q;
  return data ?? [];
}

export async function logActivity(actorId: string, action: string, detail?: string) {
  await createAdminClient().from("activity_log").insert({ actor_id: actorId, action, detail });
}

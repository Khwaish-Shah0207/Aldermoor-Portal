"use client";
import { useState } from "react";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Input } from "@/components/ui/input";
import { evaluate } from "@/lib/grades";
import { saveResults } from "@/app/actions/admin";
import { cn } from "@/lib/utils";

type Subject = { id: string; code: string; name: string; credits: number };
type Student = { id: string; student_id: string; name: string };
export type Existing = Record<string, { marks: number; published: boolean }>; // key: studentId_subjectId

export function ResultsGrid({ programmeId, termId, subjects, students, existing }: { programmeId: string; termId: string; subjects: Subject[]; students: Student[]; existing: Existing }) {
  const [filter, setFilter] = useState("");
  const [vals, setVals] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(existing).map(([k, v]) => [k, String(v.marks)])));
  const shown = students.filter((s) => (s.student_id + s.name).toLowerCase().includes(filter.toLowerCase()));

  return (
    <ActionForm action={saveResults}>
      <input type="hidden" name="programmeId" value={programmeId} />
      <input type="hidden" name="termId" value={termId} />
      <div className="border-b border-stroke p-4">
        <Input placeholder="Filter students by ID or name" value={filter} onChange={(e) => setFilter(e.target.value)} className="max-w-xs" />
      </div>
      <div className="max-h-[60vh] overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-surface">
            <tr>
              <th className="border-b border-stroke px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-heading/80">Student</th>
              {subjects.map((s) => (
                <th key={s.id} className="border-b border-stroke px-2 py-2.5 text-left text-xs font-semibold text-heading">
                  <div>{s.code}</div><div className="max-w-[8rem] truncate font-normal text-body" title={s.name}>{s.name} · {s.credits}cr</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Hidden students stay in the DOM so their marks are still submitted */}
            {students.map((st) => (
              <tr key={st.id} className={cn(!shown.includes(st) && "hidden")}>
                <td className="border-b border-stroke/70 px-4 py-2"><p className="font-medium text-heading">{st.name}</p><p className="font-mono text-xs text-body">{st.student_id}</p></td>
                {subjects.map((sub) => {
                  const key = `${st.id}_${sub.id}`;
                  const v = vals[key] ?? "";
                  const n = v === "" ? null : Number(v);
                  const g = n !== null && n >= 0 && n <= 100 ? evaluate(n) : null;
                  const pub = existing[key]?.published;
                  return (
                    <td key={sub.id} className="border-b border-stroke/70 px-2 py-2">
                      <input
                        name={`m_${key}`} type="number" min={0} max={100} step="0.5" inputMode="decimal" value={v}
                        onChange={(e) => setVals({ ...vals, [key]: e.target.value })}
                        aria-label={`${st.name} ${sub.code} marks`}
                        className={cn("h-9 w-20 rounded-[8px] border px-2 text-sm text-heading focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20", g?.result_status === "fail" ? "border-red-300 bg-red-50" : "border-stroke")}
                      />
                      <div className="mt-0.5 h-4 text-xs">
                        {g && <span className={g.result_status === "fail" ? "text-red-600" : "text-body"}>{g.grade} · {g.result_status}</span>}
                        {pub && <span className="ml-1 text-emerald-600">live</span>}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stroke bg-surface/60 p-4">
        <p className="text-xs text-body">Grades and pass/fail are calculated on the server. Drafts are never visible to students; “live” entries are already published.</p>
        <div className="flex gap-2">
          <SubmitButton name="intent" value="draft" variant="outline" pendingText="Saving…">Save draft</SubmitButton>
          <SubmitButton name="intent" value="publish" pendingText="Publishing…">Save &amp; publish</SubmitButton>
        </div>
      </div>
    </ActionForm>
  );
}

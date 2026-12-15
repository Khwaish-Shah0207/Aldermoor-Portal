import { Download } from "lucide-react";
import { requireStudent } from "@/lib/auth";
import { getPublishedResults, groupByTerm } from "@/lib/queries";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Table, Td, Th, EmptyState } from "@/components/ui/table";
import { PageHeader, Stat } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";

export const metadata = { title: "Results" };

export default async function Results() {
  const { student } = await requireStudent();
  const rows = await getPublishedResults(student.id);
  const { terms, cgpa } = groupByTerm(rows);
  const failed = rows.filter((r) => r.result_status === "fail");

  return (
    <PortalEnter>
      <PageHeader title="Examination results" description="Only results published by the examination office are shown.">
        {rows.length > 0 && (
          <Button asChild variant="outline"><a href="/api/results/pdf?term=all"><Download className="h-4 w-4" /> Full transcript (PDF)</a></Button>
        )}
      </PageHeader>

      {rows.length === 0 ? (
        <Card><EmptyState title="No published results yet" hint="Check Notices for the result announcement date." /></Card>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="CGPA" value={cgpa.toFixed(2)} hint={`${terms.length} semester${terms.length > 1 ? "s" : ""} published`} />
            <Stat label="Credits earned" value={terms.reduce((s, t) => s + t.earned, 0)} hint={`of ${terms.reduce((s, t) => s + t.credits, 0)} attempted`} tone="green" />
            <Stat label="Failed subjects" value={failed.length} tone={failed.length ? "red" : "green"} hint={failed.length ? failed.map((f) => f.subjects.code).join(", ") : "None"} />
          </div>

          {[...terms].reverse().map((t) => (
            <Card key={t.termId}>
              <CardHeader>
                <CardTitle>{t.term.name}</CardTitle>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-cream px-3.5 py-1 text-sm font-semibold text-heading">SGPA {t.sgpa.toFixed(2)}</span>
                  <Button asChild variant="ghost" size="sm"><a href={`/api/results/pdf?term=${t.termId}`}><Download className="h-4 w-4" /> PDF</a></Button>
                </div>
              </CardHeader>
              <Table>
                <thead><tr><Th>Code</Th><Th>Subject</Th><Th>Credits</Th><Th>Marks</Th><Th>Grade</Th><Th>Points</Th><Th>Result</Th></tr></thead>
                <tbody>
                  {t.rows.map((r) => (
                    <tr key={r.id} className={r.result_status === "fail" ? "bg-red-50" : ""}>
                      <Td className="font-mono text-xs">{r.subjects.code}</Td>
                      <Td className={r.result_status === "fail" ? "font-semibold text-red-800" : "font-medium"}>{r.subjects.name}</Td>
                      <Td>{r.subjects.credits}</Td>
                      <Td>{r.marks}/{r.subjects.max_marks}</Td>
                      <Td className="font-semibold">{r.grade}</Td>
                      <Td>{r.grade_points}</Td>
                      <Td><StatusBadge status={r.result_status} /></Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          ))}
        </div>
      )}
    </PortalEnter>
  );
}

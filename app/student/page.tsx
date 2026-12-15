import Link from "next/link";
import { AlertTriangle, Bell, CreditCard, GraduationCap, LifeBuoy, RotateCcw, FileText, Scale, MessageCircle } from "lucide-react";
import { requireStudent } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getLiveNotices, getPublishedResults, groupByTerm } from "@/lib/queries";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";
import { Stat } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";
import { formatDate, formatINR } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const { user, student } = await requireStudent();
  const db = createAdminClient();
  const [rows, notices, regs, pays, tickets] = await Promise.all([
    getPublishedResults(student.id),
    getLiveNotices({ limit: 4 }),
    db.from("reexam_registrations").select("id, reference_no, status, total_fee, created_at").eq("student_id", student.id).order("created_at", { ascending: false }),
    db.from("payments").select("amount, status").eq("student_id", student.id),
    db.from("support_tickets").select("id", { count: "exact", head: true }).eq("student_id", student.id).neq("status", "resolved"),
  ]);
  const { terms, cgpa } = groupByTerm(rows);
  const latest = terms[terms.length - 1];
  const failedCount = rows.filter((r) => r.result_status === "fail").length;
  const pending = (regs.data ?? []).filter((r) => r.status === "pending_payment");
  const paid = (pays.data ?? []).filter((p) => p.status === "success").reduce((s, p) => s + Number(p.amount), 0);
  const failedPays = (pays.data ?? []).filter((p) => p.status === "failed").length;

  const actions = [
    { href: "/student/results", label: "View results", icon: GraduationCap },
    { href: "/student/reexam", label: "Register for re-exam", icon: RotateCcw },
    { href: "/student/revaluation", label: "Apply for revaluation", icon: Scale },
    { href: "/student/photocopy", label: "Request photocopy", icon: FileText },
    { href: "/student/support", label: "Raise a ticket", icon: LifeBuoy },
  ];

  return (
    <PortalEnter className="space-y-6">
      <div className="relative overflow-hidden rounded-[10px] bg-heading p-6 text-white shadow-elevated sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand/25 blur-3xl"
        />
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-cream">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          Welcome back
        </span>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{user.full_name}</h1>
        <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/15 pt-4 text-sm text-cream/90">
          <span><span className="text-white/60">Student ID </span>{student.student_id}</span>
          <span><span className="text-white/60">Programme </span>{student.programmes.name}</span>
          <span><span className="text-white/60">Department </span>{student.programmes.departments.name}</span>
          <span><span className="text-white/60">Semester </span>{student.current_semester}</span>
        </div>
      </div>

      {failedCount > 0 && !pending.length && (
        <Link href="/student/reexam" className="flex items-center gap-3 rounded-[10px] border border-brand/30 bg-brand-soft px-4 py-3 text-sm font-medium text-heading transition-colors hover:bg-cream">
          <AlertTriangle className="h-4 w-4 shrink-0 text-brand" />
          You have {failedCount} failed subject{failedCount > 1 ? "s" : ""}. Check re-examination eligibility.
        </Link>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="CGPA" value={rows.length ? cgpa.toFixed(2) : "—"} hint={latest ? `Latest SGPA ${latest.sgpa.toFixed(2)}` : "No published results"} />
        <Stat label="Pending re-exam applications" value={pending.length} tone={pending.length ? "amber" : "green"} hint={pending.length ? "Payment awaited" : "Nothing pending"} />
        <Stat label="Fees paid (simulated)" value={formatINR(paid)} tone="green" hint={failedPays ? `${failedPays} failed attempt${failedPays > 1 ? "s" : ""}` : "No failed payments"} />
        <Stat label="Open support tickets" value={tickets.count ?? 0} tone={tickets.count ? "amber" : "green"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>{latest ? `Latest results · ${latest.term.name}` : "Latest results"}</CardTitle>
            <Link href="/student/results" className="text-sm font-semibold text-heading hover:text-brand hover:underline">All results</Link>
          </CardHeader>
          {latest ? (
            <Table>
              <thead><tr><Th>Subject</Th><Th>Marks</Th><Th>Grade</Th><Th>Status</Th></tr></thead>
              <tbody>
                {latest.rows.map((r) => (
                  <tr key={r.id} className={r.result_status === "fail" ? "bg-red-50/50" : ""}>
                    <Td><span className="font-medium">{r.subjects.name}</span><span className="ml-2 text-xs text-body">{r.subjects.code}</span></Td>
                    <Td>{r.marks}/{r.subjects.max_marks}</Td><Td>{r.grade}</Td><Td><StatusBadge status={r.result_status} /></Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <CardContent className="text-sm text-body">Results will appear here once the examination office publishes them.</CardContent>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent notices</CardTitle>
            <Link href="/student/notices" className="text-sm font-semibold text-heading hover:text-brand hover:underline">View all</Link>
          </CardHeader>
          <ul className="divide-y divide-stroke/70">
            {notices.length === 0 && <li className="p-5 text-sm text-body">No notices right now.</li>}
            {notices.map((n) => (
              <li key={n.id}>
                <Link href={`/student/notices/${n.id}`} className="block px-5 py-3.5 transition-colors hover:bg-cream/40">
                  <div className="flex items-center gap-2">
                    {n.is_important && <Badge tone="red">Important</Badge>}
                    <Badge>{n.category}</Badge>
                    <span className="text-xs text-body">{formatDate(n.publish_at)}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-heading">{n.title}</p>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Quick actions</CardTitle></CardHeader>
          <CardContent className="grid gap-2.5 sm:grid-cols-2">
            {actions.map((a) => (
              <Link key={a.href} href={a.href} className="group flex items-center gap-3 rounded-[10px] border border-stroke bg-white px-3.5 py-2.5 text-sm font-semibold text-heading transition-all duration-300 hover:border-heading hover:bg-cream/60">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cream text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                  <a.icon className="h-4 w-4" />
                </span>
                {a.label}
              </Link>
            ))}
            <p className="flex items-center gap-3 rounded-[10px] border border-dashed border-stroke px-3.5 py-2.5 text-sm text-body">
              <MessageCircle className="h-4 w-4 text-brand" /> Ask the assistant (bottom right)
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Re-examination applications</CardTitle><Link href="/student/reexam" className="text-sm font-semibold text-heading hover:text-brand hover:underline">Manage</Link></CardHeader>
          {(regs.data ?? []).length === 0 ? (
            <CardContent className="text-sm text-body">No applications yet.</CardContent>
          ) : (
            <ul className="divide-y divide-stroke/70">
              {(regs.data ?? []).slice(0, 4).map((r) => (
                <li key={r.id} className="flex items-center justify-between px-5 py-3.5 text-sm">
                  <div><p className="font-semibold text-heading">{r.reference_no}</p><p className="text-xs text-body">{formatDate(r.created_at)} · {formatINR(r.total_fee)}</p></div>
                  <StatusBadge status={r.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </PortalEnter>
  );
}

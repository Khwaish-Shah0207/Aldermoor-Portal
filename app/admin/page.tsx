import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader, Stat } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";
import { EmptyState } from "@/components/ui/table";
import { formatDateTime, formatINR } from "@/lib/utils";

export const metadata = { title: "Admin overview" };

export default async function AdminHome() {
  await requireAdmin();
  const db = createAdminClient();
  const count = (t: string, f?: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    const q = db.from(t).select("id", { count: "exact", head: true });
    return (f ? f(q) : q).then((r: { count: number | null }) => r.count ?? 0);
  };
  const [students, programmes, published, pendingRe, openTickets, paid, activity] = await Promise.all([
    count("students"),
    count("programmes"),
    count("results", (q) => q.eq("published", true)),
    count("reexam_registrations", (q) => q.eq("status", "pending_payment")),
    count("support_tickets", (q) => q.neq("status", "resolved")),
    db.from("payments").select("amount").eq("status", "success"),
    db.from("activity_log").select("id, action, detail, created_at, users(full_name)").order("created_at", { ascending: false }).limit(10),
  ]);
  const collected = (paid.data ?? []).reduce((s, p) => s + Number(p.amount), 0);

  return (
    <PortalEnter>
      <PageHeader title="Overview" description="University-wide snapshot." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Total students" value={students} />
        <Stat label="Programmes" value={programmes} />
        <Stat label="Published results" value={published} tone="green" hint="result entries visible to students" />
        <Stat label="Pending re-exam registrations" value={pendingRe} tone="amber" hint="awaiting payment" />
        <Stat label="Fee collection (simulated)" value={formatINR(collected)} tone="green" />
        <Stat label="Open support tickets" value={openTickets} tone={openTickets ? "amber" : "green"} />
      </div>
      <Card className="mt-6">
        <CardHeader><CardTitle>Recent activity</CardTitle></CardHeader>
        {(activity.data ?? []).length === 0 ? <EmptyState title="No activity yet" /> : (
          <ul className="divide-y divide-stroke/70">
            {(activity.data ?? []).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 text-sm">
                <div><span className="font-semibold text-heading">{a.action}</span>{a.detail && <span className="text-body"> · {a.detail}</span>}</div>
                <div className="shrink-0 text-xs text-body">{(a.users as unknown as { full_name: string } | null)?.full_name ?? "System"} · {formatDateTime(a.created_at)}</div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </PortalEnter>
  );
}

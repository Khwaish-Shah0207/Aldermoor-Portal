import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { StatusBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState, Table, Td, Th } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Support tickets" };
const FILTERS = [["", "All"], ["open", "Open"], ["in_progress", "In progress"], ["resolved", "Resolved"]];

export default async function AdminTickets({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const { status } = await searchParams;
  let q = createAdminClient().from("support_tickets").select("id, ticket_no, subject, category, status, updated_at, students(student_id, users(full_name))").order("updated_at", { ascending: false });
  if (status && ["open", "in_progress", "resolved"].includes(status)) q = q.eq("status", status);
  const { data } = await q;
  const list = (data ?? []) as unknown as { id: string; ticket_no: string; subject: string; category: string; status: string; updated_at: string; students: { student_id: string; users: { full_name: string } } }[];
  return (
    <PortalEnter>
      <PageHeader title="Support tickets" />
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map(([v, l]) => (
          <Link key={v} href={v ? `/admin/tickets?status=${v}` : "/admin/tickets"} className={cn("rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors", (status ?? "") === v ? "border-heading bg-heading text-white" : "border-stroke bg-white text-heading hover:bg-cream/60")}>{l}</Link>
        ))}
      </div>
      <Card>
        {list.length === 0 ? <EmptyState title="No tickets in this view" /> : (
          <Table>
            <thead><tr><Th>Ticket</Th><Th>Student</Th><Th>Subject</Th><Th>Updated</Th><Th>Status</Th></tr></thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.id}>
                  <Td className="font-mono text-xs">{t.ticket_no}</Td>
                  <Td>{t.students.users.full_name}<p className="font-mono text-xs text-body">{t.students.student_id}</p></Td>
                  <Td><Link href={`/admin/tickets/${t.id}`} className="font-semibold text-heading hover:text-brand hover:underline">{t.subject}</Link><p className="text-xs text-body">{t.category}</p></Td>
                  <Td>{formatDateTime(t.updated_at)}</Td><Td><StatusBadge status={t.status} /></Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </PortalEnter>
  );
}

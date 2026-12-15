import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteNotice } from "@/app/actions/admin";
import { ConfirmAction } from "@/components/action-form";
import { NoticeForm } from "@/components/notice-form";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, Table, Td, Th } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Notice management" };

// Convert a UTC timestamp to the IST value expected by <input type="datetime-local">.
const toIstInput = (iso?: string | null) => (iso ? new Date(new Date(iso).getTime() + 5.5 * 3600_000).toISOString().slice(0, 16) : "");

export default async function AdminNotices({ searchParams }: { searchParams: Promise<{ edit?: string; new?: string; saved?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const db = createAdminClient();
  const { data } = await db.from("notices").select("*").order("created_at", { ascending: false });
  const notices = data ?? [];
  const editing = sp.edit ? notices.find((n) => n.id === sp.edit) : undefined;
  const showForm = !!editing || sp.new === "1";

  return (
    <PortalEnter>
      <PageHeader title="Notices" description="Create, schedule and retire university notices.">
        {!showForm && <Button asChild><Link href="/admin/notices?new=1"><Plus className="h-4 w-4" /> New notice</Link></Button>}
      </PageHeader>
      {sp.saved && <p className="mb-4 rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-800">Notice saved.</p>}
      {showForm ? (
        <Card className="mb-6">
          <CardHeader><CardTitle>{editing ? "Edit notice" : "New notice"}</CardTitle><Button asChild variant="ghost" size="sm"><Link href="/admin/notices">Cancel</Link></Button></CardHeader>
          <NoticeForm d={editing ? { ...editing, publish_at: toIstInput(editing.publish_at), expires_at: toIstInput(editing.expires_at) } : { publish_at: toIstInput(new Date().toISOString()) }} />
        </Card>
      ) : (
        <Card>
          {notices.length === 0 ? <EmptyState title="No notices yet" /> : (
            <Table>
              <thead><tr><Th>Title</Th><Th>Category</Th><Th>Publish</Th><Th>Expires</Th><Th>Status</Th><Th><span className="sr-only">Actions</span></Th></tr></thead>
              <tbody>
                {notices.map((n) => (
                  <tr key={n.id}>
                    <Td className="max-w-xs"><span className="font-medium">{n.title}</span> {n.is_important && <Badge tone="red" className="ml-1">Important</Badge>}</Td>
                    <Td>{n.category}</Td><Td>{formatDate(n.publish_at)}</Td><Td>{formatDate(n.expires_at)}</Td>
                    <Td><StatusBadge status={n.status} /></Td>
                    <Td>
                      <div className="flex gap-2">
                        <Button asChild size="sm" variant="outline"><Link href={`/admin/notices?edit=${n.id}`}><Pencil className="h-3.5 w-3.5" /> Edit</Link></Button>
                        <ConfirmAction action={deleteNotice} hidden={{ id: n.id }} title="Delete this notice?" description={`“${n.title}” will be removed permanently.`} trigger="Delete" confirmLabel="Delete" variant="destructive" />
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      )}
    </PortalEnter>
  );
}

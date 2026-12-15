import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminReply, setTicketStatus } from "@/app/actions/admin";
import { ActionForm, ConfirmAction, SubmitButton } from "@/components/action-form";
import { TicketThread, type Msg } from "@/components/ticket-thread";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { PortalEnter } from "@/components/motion";

export default async function AdminTicket({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = createAdminClient();
  const { data: t } = await db.from("support_tickets").select("*, students(student_id, users(full_name, email))").eq("id", id).maybeSingle();
  if (!t) notFound();
  const { data: msgs } = await db.from("ticket_messages").select("id, sender_role, body, created_at").eq("ticket_id", id).order("created_at");
  const st = t.students as { student_id: string; users: { full_name: string; email: string } };
  return (
    <PortalEnter className="mx-auto max-w-3xl">
      <Link href="/admin/tickets" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-heading hover:text-brand hover:underline"><ArrowLeft className="h-4 w-4" /> All tickets</Link>
      <Card>
        <CardHeader className="flex-wrap">
          <div>
            <p className="font-mono text-xs text-body">{t.ticket_no} · {t.category}</p>
            <h1 className="text-lg font-semibold text-heading">{t.subject}</h1>
            <p className="text-sm text-body">{st.users.full_name} · {st.student_id} · {st.users.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={t.status} />
            {t.status !== "resolved" && <ConfirmAction action={setTicketStatus} hidden={{ ticketId: t.id, status: "resolved" }} title="Mark as resolved?" description="The student can still reply, which reopens the ticket." trigger="Resolve" confirmLabel="Resolve ticket" variant="success" />}
            {t.status === "resolved" && <ConfirmAction action={setTicketStatus} hidden={{ ticketId: t.id, status: "open" }} title="Reopen this ticket?" description="The ticket returns to the open queue." trigger="Reopen" confirmLabel="Reopen" />}
            {t.status === "open" && <ConfirmAction action={setTicketStatus} hidden={{ ticketId: t.id, status: "in_progress" }} title="Mark as in progress?" description="Shows the student that someone is working on it." trigger="In progress" confirmLabel="Update" />}
          </div>
        </CardHeader>
        <TicketThread messages={(msgs ?? []) as Msg[]} viewer="admin" />
        <ActionForm action={adminReply} resetOnSuccess className="space-y-3 border-t border-stroke p-5">
          <input type="hidden" name="ticketId" value={t.id} />
          <Textarea name="body" required maxLength={2000} placeholder="Write a reply to the student…" />
          <SubmitButton pendingText="Sending…">Send reply</SubmitButton>
        </ActionForm>
      </Card>
    </PortalEnter>
  );
}

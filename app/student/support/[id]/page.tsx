import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireStudent } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { replyToTicket } from "@/app/actions/student";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { TicketThread, type Msg } from "@/components/ticket-thread";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { PortalEnter } from "@/components/motion";

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { student } = await requireStudent();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = createAdminClient();
  const { data: t } = await db.from("support_tickets").select("*").eq("id", id).eq("student_id", student.id).maybeSingle();
  if (!t) notFound();
  const { data: msgs } = await db.from("ticket_messages").select("id, sender_role, body, created_at").eq("ticket_id", t.id).order("created_at");

  return (
    <PortalEnter className="mx-auto max-w-3xl">
      <Link href="/student/support" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-heading hover:text-brand hover:underline"><ArrowLeft className="h-4 w-4" /> All tickets</Link>
      <Card>
        <CardHeader className="flex-wrap">
          <div>
            <p className="font-mono text-xs text-body">{t.ticket_no} · {t.category}</p>
            <h1 className="text-lg font-semibold text-heading">{t.subject}</h1>
          </div>
          <StatusBadge status={t.status} />
        </CardHeader>
        <TicketThread messages={(msgs ?? []) as Msg[]} viewer="student" />
        <ActionForm action={replyToTicket} resetOnSuccess className="space-y-3 border-t border-stroke p-5">
          <input type="hidden" name="ticketId" value={t.id} />
          <Textarea name="body" required maxLength={2000} placeholder={t.status === "resolved" ? "Reply to reopen this ticket…" : "Write a reply…"} />
          <SubmitButton pendingText="Sending…">Send reply</SubmitButton>
        </ActionForm>
      </Card>
    </PortalEnter>
  );
}

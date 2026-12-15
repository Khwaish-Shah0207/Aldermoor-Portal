import Link from "next/link";
import { requireStudent } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createTicket } from "@/app/actions/student";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { EmptyState, Table, Td, Th } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Support" };
const CATEGORIES = ["Examination", "Fees & Payments", "Results", "Technical", "Other"];

export default async function Support() {
  const { student } = await requireStudent();
  const { data } = await createAdminClient().from("support_tickets").select("*").eq("student_id", student.id).order("updated_at", { ascending: false });
  const tickets = data ?? [];
  return (
    <PortalEnter>
      <PageHeader title="Support" description="Raise a ticket and track the conversation with the university office." />
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2 lg:self-start">
          <CardHeader><CardTitle>New ticket</CardTitle></CardHeader>
          <CardContent>
            <ActionForm action={createTicket} className="space-y-4">
              <div><Label htmlFor="category">Category</Label><Select id="category" name="category" defaultValue="Examination">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select></div>
              <div><Label htmlFor="subject">Subject</Label><Input id="subject" name="subject" required minLength={5} maxLength={120} placeholder="Short summary of the issue" /></div>
              <div><Label htmlFor="description">Description</Label><Textarea id="description" name="description" required minLength={10} maxLength={2000} placeholder="Include subject codes, dates or transaction IDs where relevant." /></div>
              <SubmitButton pendingText="Submitting…">Submit ticket</SubmitButton>
            </ActionForm>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader><CardTitle>Your tickets</CardTitle></CardHeader>
          {tickets.length === 0 ? <EmptyState title="No tickets yet" hint="Use the form to contact the university office." /> : (
            <Table>
              <thead><tr><Th>Ticket</Th><Th>Subject</Th><Th>Updated</Th><Th>Status</Th></tr></thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id}>
                    <Td className="font-mono text-xs">{t.ticket_no}</Td>
                    <Td><Link href={`/student/support/${t.id}`} className="font-semibold text-heading hover:text-brand hover:underline">{t.subject}</Link><p className="text-xs text-body">{t.category}</p></Td>
                    <Td>{formatDateTime(t.updated_at)}</Td>
                    <Td><StatusBadge status={t.status} /></Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      </div>
    </PortalEnter>
  );
}

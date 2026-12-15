import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { EmptyState, Table, Td, Th } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";

export const metadata = { title: "Students" };

export default async function Students({ searchParams }: { searchParams: Promise<{ q?: string; programme?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const db = createAdminClient();
  const { data: programmes } = await db.from("programmes").select("id, code, name").order("code");
  let query = db.from("students").select("id, student_id, current_semester, academic_status, programme_id, programmes(code, name), users!inner(id, full_name, email, status)").order("student_id").limit(200);
  const q = (sp.q ?? "").trim().replace(/[,()%*]/g, " ").slice(0, 40);
  if (sp.programme && /^[0-9a-f-]{36}$/i.test(sp.programme)) query = query.eq("programme_id", sp.programme);
  const { data } = await query;
  type Row = { id: string; student_id: string; current_semester: number; academic_status: string; programmes: { code: string; name: string }; users: { full_name: string; email: string; status: string } };
  let list = (data ?? []) as unknown as Row[];
  if (q) list = list.filter((s) => s.student_id.toLowerCase().includes(q.toLowerCase()) || s.users.full_name.toLowerCase().includes(q.toLowerCase()));

  return (
    <PortalEnter>
      <PageHeader title="Students" description={`${list.length} student${list.length === 1 ? "" : "s"} shown`} />
      <Card>
        <form className="flex flex-wrap gap-3 border-b border-stroke p-4">
          <Input name="q" defaultValue={sp.q ?? ""} placeholder="Search by student ID or name" className="max-w-xs" />
          <Select name="programme" defaultValue={sp.programme ?? ""} className="max-w-xs">
            <option value="">All programmes</option>
            {(programmes ?? []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </Select>
          <Button type="submit">Search</Button>
          {(sp.q || sp.programme) && <Button asChild variant="ghost"><Link href="/admin/students">Clear</Link></Button>}
        </form>
        {list.length === 0 ? <EmptyState title="No students match your search" /> : (
          <Table>
            <thead><tr><Th>Student ID</Th><Th>Name</Th><Th>Programme</Th><Th>Semester</Th><Th>Academic status</Th><Th>Account</Th></tr></thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id}>
                  <Td className="font-mono text-xs">{s.student_id}</Td>
                  <Td><Link className="font-semibold text-heading hover:text-brand hover:underline" href={`/admin/students/${s.id}`}>{s.users.full_name}</Link><p className="text-xs text-body">{s.users.email}</p></Td>
                  <Td>{s.programmes.code}</Td><Td>{s.current_semester}</Td><Td>{s.academic_status}</Td>
                  <Td><StatusBadge status={s.users.status} /></Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </PortalEnter>
  );
}

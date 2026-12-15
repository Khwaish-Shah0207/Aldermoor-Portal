import { requireStudent } from "@/lib/auth";
import { updateProfile } from "@/app/actions/student";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "My profile" };

export default async function Profile() {
  const { user, student } = await requireStudent();
  const fields: [string, React.ReactNode][] = [
    ["Student ID", student.student_id],
    ["Full name", user.full_name],
    ["Email", user.email],
    ["Programme", student.programmes.name],
    ["Department", student.programmes.departments.name],
    ["Year / semester", `Year ${Math.ceil(student.current_semester / 2)} · Semester ${student.current_semester}`],
    ["Admission year", student.admission_year],
    ["Date of birth", formatDate(student.date_of_birth)],
    ["Academic status", <Badge key="s" tone={student.academic_status === "Active" ? "green" : "amber"}>{student.academic_status}</Badge>],
  ];
  return (
    <PortalEnter>
      <PageHeader title="My profile" description="Academic details are managed by the university office." />
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader><CardTitle>Academic details</CardTitle></CardHeader>
          <CardContent>
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {fields.map(([k, v]) => (
                <div key={k}><dt className="text-xs uppercase tracking-wider text-body">{k}</dt><dd className="mt-0.5 text-sm font-semibold text-heading">{v}</dd></div>
              ))}
            </dl>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Contact details</CardTitle></CardHeader>
          <CardContent>
            <ActionForm action={updateProfile} className="space-y-4">
              <div><Label htmlFor="phone">Phone</Label><Input id="phone" name="phone" defaultValue={student.phone ?? ""} required /></div>
              <div><Label htmlFor="address">Address</Label><Textarea id="address" name="address" defaultValue={student.address ?? ""} maxLength={250} /></div>
              <SubmitButton pendingText="Saving…">Save changes</SubmitButton>
            </ActionForm>
          </CardContent>
        </Card>
      </div>
    </PortalEnter>
  );
}

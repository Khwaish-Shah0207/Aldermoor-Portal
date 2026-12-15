import { AppShell, type NavItem } from "@/components/app-shell";
import { ChatWidget } from "@/components/chat-widget";
import { requireStudent } from "@/lib/auth";

export const dynamic = "force-dynamic";

const NAV: NavItem[] = [
  { href: "/student", label: "Dashboard", icon: "dashboard" },
  { href: "/student/profile", label: "My profile", icon: "profile" },
  { href: "/student/results", label: "Results", icon: "results" },
  { href: "/student/reexam", label: "Re-examination", icon: "reexam" },
  { href: "/student/photocopy", label: "Photocopy", icon: "photocopy" },
  { href: "/student/revaluation", label: "Revaluation", icon: "reval" },
  { href: "/student/payments", label: "Payments", icon: "payments" },
  { href: "/student/notices", label: "Notices", icon: "notices" },
  { href: "/student/support", label: "Support", icon: "support" },
];

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const { user, student } = await requireStudent();
  return (
    <AppShell nav={NAV} area="student" user={{ name: user.full_name, sub: student.student_id }}>
      {children}
      <ChatWidget />
    </AppShell>
  );
}

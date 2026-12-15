import { AppShell, type NavItem } from "@/components/app-shell";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const NAV: NavItem[] = [
  { href: "/admin", label: "Overview", icon: "dashboard" },
  { href: "/admin/students", label: "Students", icon: "students" },
  { href: "/admin/results", label: "Results", icon: "marks" },
  { href: "/admin/reexams", label: "Re-examinations", icon: "reexam" },
  { href: "/admin/applications", label: "Photocopy & revaluation", icon: "apps" },
  { href: "/admin/notices", label: "Notices", icon: "megaphone" },
  { href: "/admin/tickets", label: "Support tickets", icon: "tickets" },
];

// The login page lives under /admin, so this layout renders it without the shell.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin" || user.status !== "active") return <>{children}</>;
  return (
    <AppShell nav={NAV} area="admin" user={{ name: user.full_name, sub: `Admin · ${user.login_id}` }}>
      {children}
    </AppShell>
  );
}

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  UserCircle,
  GraduationCap,
  RotateCcw,
  CreditCard,
  Bell,
  LifeBuoy,
  FileText,
  Scale,
  Users,
  ClipboardList,
  Megaphone,
  Inbox,
  ListChecks,
  Menu,
  X,
  LogOut,
  ExternalLink,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "@/app/actions/auth";
import { BrandLogo } from "@/components/brand-logo";

const ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  profile: UserCircle,
  results: GraduationCap,
  reexam: RotateCcw,
  payments: CreditCard,
  notices: Bell,
  support: LifeBuoy,
  photocopy: FileText,
  reval: Scale,
  students: Users,
  marks: ClipboardList,
  megaphone: Megaphone,
  tickets: Inbox,
  apps: ListChecks,
};

export type NavItem = { href: string; label: string; icon: keyof typeof ICONS };

export function AppShell({
  nav,
  user,
  area,
  children,
}: {
  nav: NavItem[];
  user: { name: string; sub: string };
  area: "student" | "admin";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const root = nav[0].href;

  const sidebar = (
    <div className="flex h-full flex-col bg-heading text-white">
      <div className="border-b border-white/10 px-5 py-5">
        <BrandLogo tone="light" size="sm" href={root} />
        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-cream/75">
          {area === "admin" ? "Administration Console" : "Student Portal"}
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main">
        {nav.map((n) => {
          const Icon = ICONS[n.icon];
          const active = n.href === root ? pathname === root : pathname.startsWith(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-[10px] px-3.5 py-2.5 text-sm transition-all duration-300 ease-eduvera",
                active
                  ? "bg-brand font-semibold text-white shadow-sm"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-transform duration-300",
                  active ? "text-white" : "text-cream/80 group-hover:scale-105 group-hover:text-white"
                )}
              />
              <span>{n.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-1">
        <Link
          href="/"
          className="flex w-full items-center gap-3 rounded-[10px] px-3.5 py-2 text-xs font-medium text-cream/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          University Website
        </Link>
        <form action={logout}>
          <input type="hidden" name="portal" value={area} />
          <button className="flex w-full items-center gap-3 rounded-[10px] px-3.5 py-2.5 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface/60 lg:flex">
      <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 border-r border-heading-dark lg:block">
        {sidebar}
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-64 shadow-elevated">{sidebar}</div>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-stroke bg-white/95 px-4 backdrop-blur-md lg:px-8">
          <button
            className="rounded-[10px] border border-stroke p-2 text-heading transition-colors hover:bg-cream lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <div className="hidden items-center gap-2.5 lg:flex">
            <span className="h-2 w-2 rounded-full bg-brand" />
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-heading/75">
              {area === "admin" ? "Administration Console" : "Academic Year 2026–27"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <p className="text-sm font-semibold text-heading">{user.name}</p>
              <p className="text-xs text-body">{user.sub}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-heading/15 bg-cream text-sm font-semibold text-heading">
              {user.name
                .split(" ")
                .map((s) => s[0])
                .slice(0, 2)
                .join("")}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

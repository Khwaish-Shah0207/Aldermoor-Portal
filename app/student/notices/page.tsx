import Link from "next/link";
import { requireStudent } from "@/lib/auth";
import { getLiveNotices } from "@/lib/queries";
import { NOTICE_CATEGORIES } from "@/lib/validators";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { PortalEnter } from "@/components/motion";
import { cn, formatDate } from "@/lib/utils";

export const metadata = { title: "Notices" };

export default async function Notices({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  await requireStudent();
  const { category } = await searchParams;
  const valid = NOTICE_CATEGORIES.find((c) => c === category);
  const notices = await getLiveNotices({ category: valid });
  const tabs = ["All", ...NOTICE_CATEGORIES];

  return (
    <PortalEnter>
      <PageHeader title="University notices" description="Important notices are pinned to the top." />
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const active = (t === "All" && !valid) || t === valid;
          return (
            <Link key={t} href={t === "All" ? "/student/notices" : `/student/notices?category=${t}`}
              className={cn("rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors", active ? "border-heading bg-heading text-white" : "border-stroke bg-white text-heading hover:bg-cream/60")}>
              {t}
            </Link>
          );
        })}
      </div>
      <Card>
        {notices.length === 0 ? (
          <EmptyState title="No notices in this category" />
        ) : (
          <ul className="divide-y divide-stroke/70">
            {notices.map((n) => (
              <li key={n.id}>
                <Link href={`/student/notices/${n.id}`} className={cn("block px-5 py-4 transition-colors hover:bg-cream/40", n.is_important && "border-l-4 border-brand bg-brand-soft/40")}>
                  <div className="flex flex-wrap items-center gap-2">
                    {n.is_important && <Badge tone="red">Important</Badge>}
                    <Badge tone="blue">{n.category}</Badge>
                    <span className="text-xs text-body">{formatDate(n.publish_at)}</span>
                  </div>
                  <p className="mt-1.5 font-semibold text-heading">{n.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-sm text-body">{n.body}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </PortalEnter>
  );
}

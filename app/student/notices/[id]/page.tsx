import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireStudent } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PortalEnter } from "@/components/motion";
import { formatDate } from "@/lib/utils";

export default async function NoticeDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireStudent();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const now = new Date().toISOString();
  const { data: n } = await createAdminClient()
    .from("notices").select("*").eq("id", id).eq("status", "published").lte("publish_at", now).or(`expires_at.is.null,expires_at.gt.${now}`).maybeSingle();
  if (!n) notFound();
  return (
    <PortalEnter className="mx-auto max-w-3xl">
      <Link href="/student/notices" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-heading hover:text-brand hover:underline"><ArrowLeft className="h-4 w-4" /> All notices</Link>
      <Card>
        <CardContent className="space-y-3 p-6">
          <div className="flex flex-wrap items-center gap-2">
            {n.is_important && <Badge tone="red">Important</Badge>}
            <Badge tone="blue">{n.category}</Badge>
            <span className="text-xs text-body">Published {formatDate(n.publish_at)}{n.expires_at ? ` · Valid until ${formatDate(n.expires_at)}` : ""}</span>
          </div>
          <h1 className="text-2xl font-semibold text-heading">{n.title}</h1>
          <p className="whitespace-pre-wrap leading-relaxed text-body">{n.body}</p>
        </CardContent>
      </Card>
    </PortalEnter>
  );
}

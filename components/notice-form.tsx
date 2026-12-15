"use client";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { saveNotice } from "@/app/actions/admin";
import { NOTICE_CATEGORIES } from "@/lib/validators";

export type NoticeDefaults = { id?: string; title?: string; body?: string; category?: string; is_important?: boolean; publish_at?: string; expires_at?: string };

export function NoticeForm({ d }: { d: NoticeDefaults }) {
  return (
    <ActionForm action={saveNotice} className="space-y-4 p-5">
      {d.id && <input type="hidden" name="id" value={d.id} />}
      <div><Label htmlFor="title">Title</Label><Input id="title" name="title" defaultValue={d.title} required minLength={5} maxLength={150} /></div>
      <div><Label htmlFor="body">Notice text</Label><Textarea id="body" name="body" defaultValue={d.body} required minLength={10} maxLength={5000} className="min-h-[140px]" /></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div><Label htmlFor="category">Category</Label><Select id="category" name="category" defaultValue={d.category ?? "General"}>{NOTICE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select></div>
        <div><Label htmlFor="publish_at">Publish on</Label><Input id="publish_at" name="publish_at" type="datetime-local" defaultValue={d.publish_at} required /></div>
        <div><Label htmlFor="expires_at">Expires on (optional)</Label><Input id="expires_at" name="expires_at" type="datetime-local" defaultValue={d.expires_at} /></div>
      </div>
      <label className="flex items-center gap-2 text-sm text-heading"><input type="checkbox" name="is_important" defaultChecked={d.is_important} className="h-4 w-4 accent-brand" /> Mark as important (pinned and highlighted)</label>
      <div className="flex gap-2">
        <SubmitButton name="intent" value="publish" pendingText="Saving…">Publish</SubmitButton>
        <SubmitButton name="intent" value="draft" variant="outline" pendingText="Saving…">Save as draft</SubmitButton>
      </div>
      <p className="text-xs text-body">Times are in India Standard Time. A published notice becomes visible at its publication time.</p>
    </ActionForm>
  );
}

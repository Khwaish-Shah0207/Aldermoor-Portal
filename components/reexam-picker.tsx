"use client";
import { useState } from "react";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { registerReexam } from "@/app/actions/student";
import { formatINR } from "@/lib/utils";

export type Eligible = { subject_id: string; code: string; name: string; marks: number; term: string; fee: number };

export function ReexamPicker({ items }: { items: Eligible[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const chosen = items.filter((i) => picked.includes(i.subject_id));
  const total = chosen.reduce((s, i) => s + i.fee, 0);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <div>
      <ul className="divide-y divide-stroke">
        {items.map((i) => (
          <li key={i.subject_id}>
            <label className="flex cursor-pointer items-center gap-4 px-5 py-3.5 transition-colors hover:bg-cream/40">
              <input type="checkbox" className="h-4 w-4 rounded border-stroke accent-brand" checked={picked.includes(i.subject_id)} onChange={() => toggle(i.subject_id)} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-heading">{i.name} <span className="ml-1 text-xs font-normal text-body">{i.code}</span></p>
                <p className="text-xs text-body">{i.term} · scored {i.marks}</p>
              </div>
              <span className="text-sm font-semibold text-heading">{formatINR(i.fee)}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stroke bg-surface/60 px-5 py-4">
        <p className="text-sm text-body">{chosen.length} subject{chosen.length === 1 ? "" : "s"} selected · <span className="font-semibold text-heading">Total {formatINR(total)}</span></p>
        <Button disabled={!chosen.length} onClick={() => setOpen(true)}>Review summary</Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle className="text-lg font-semibold text-heading">Registration summary</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-body">Confirm to continue to the payment page. Your registration is confirmed after a successful payment.</DialogDescription>
          <ul className="mt-4 divide-y divide-stroke rounded-[10px] border border-stroke text-sm">
            {chosen.map((i) => (
              <li key={i.subject_id} className="flex justify-between px-3 py-2 text-heading"><span>{i.name}</span><span>{formatINR(i.fee)}</span></li>
            ))}
            <li className="flex justify-between bg-cream/60 px-3 py-2 font-semibold text-heading"><span>Total</span><span>{formatINR(total)}</span></li>
          </ul>
          <ActionForm action={registerReexam} className="mt-5 flex justify-end gap-2">
            {chosen.map((i) => <input key={i.subject_id} type="hidden" name="subjectId" value={i.subject_id} />)}
            <DialogClose asChild><Button type="button" variant="outline">Back</Button></DialogClose>
            <SubmitButton pendingText="Creating…">Proceed to payment</SubmitButton>
          </ActionForm>
        </DialogContent>
      </Dialog>
    </div>
  );
}

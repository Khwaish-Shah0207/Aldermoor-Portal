import * as React from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export const Table = ({ className, ...p }: React.TableHTMLAttributes<HTMLTableElement>) => (
  <div className="overflow-x-auto">
    <table className={cn("w-full text-left text-sm", className)} {...p} />
  </div>
);

export const Th = ({ className, ...p }: React.ThHTMLAttributes<HTMLTableCellElement>) => (
  <th
    className={cn(
      "whitespace-nowrap border-b border-stroke bg-surface/80 px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-heading/80",
      className
    )}
    {...p}
  />
);

export const Td = ({ className, ...p }: React.TdHTMLAttributes<HTMLTableCellElement>) => (
  <td className={cn("border-b border-stroke/70 px-4 py-3.5 align-middle text-heading", className)} {...p} />
);

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-cream text-brand">
        <Inbox className="h-5 w-5" />
      </div>
      <p className="mt-3 font-semibold text-heading">{title}</p>
      {hint && <p className="mt-1 max-w-sm text-sm text-body">{hint}</p>}
    </div>
  );
}

import { cn } from "@/lib/utils";

const tones = {
  gray: "bg-surface text-body border border-stroke",
  blue: "bg-cream text-heading border border-heading/15",
  green: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  red: "bg-red-50 text-red-700 border border-red-200",
  amber: "bg-amber-50 text-amber-800 border border-amber-200",
} as const;

export function Badge({
  tone = "gray",
  className,
  children,
}: {
  tone?: keyof typeof tones;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize tracking-tight",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

const STATUS_TONE: Record<string, keyof typeof tones> = {
  pass: "green",
  fail: "red",
  success: "green",
  failed: "red",
  initiated: "amber",
  confirmed: "green",
  pending_payment: "amber",
  submitted: "blue",
  in_progress: "blue",
  completed: "green",
  rejected: "red",
  open: "amber",
  resolved: "green",
  published: "green",
  draft: "gray",
  active: "green",
  suspended: "red",
};

export const StatusBadge = ({ status }: { status: string }) => (
  <Badge tone={STATUS_TONE[status] ?? "gray"}>{status.replace(/_/g, " ")}</Badge>
);

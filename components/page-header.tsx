import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-stroke pb-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-heading sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-body">{description}</p>}
      </div>
      {children}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone = "navy",
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  tone?: "navy" | "red" | "green" | "amber";
}) {
  const bar = {
    navy: "bg-heading",
    red: "bg-red-500",
    green: "bg-emerald-500",
    amber: "bg-brand",
  }[tone];

  return (
    <div className="relative overflow-hidden rounded-[10px] border border-stroke bg-white p-5 shadow-card transition-all duration-400 ease-eduvera hover:-translate-y-0.5 hover:border-heading/30">
      <span className={cn("absolute inset-y-0 left-0 w-1", bar)} />
      <p className="text-xs font-semibold uppercase tracking-[0.06em] text-body">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-heading sm:text-3xl">{value}</p>
      {hint && <p className="mt-1 text-xs text-body">{hint}</p>}
    </div>
  );
}

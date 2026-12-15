import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandLogo({
  tone = "dark",
  size = "md",
  href = "/",
  className,
}: {
  tone?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  href?: string;
  className?: string;
}) {
  const isLight = tone === "light";
  const boxSize =
    size === "lg" ? "h-14 w-14 rounded-xl" : size === "sm" ? "h-9 w-9 rounded-lg" : "h-10 w-10 rounded-[10px]";
  const titleSize = size === "lg" ? "text-xl" : size === "sm" ? "text-sm" : "text-base";

  const content = (
    <span className={cn("inline-flex items-center gap-3 select-none", className)}>
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center font-semibold tracking-tight transition-transform duration-300 ease-eduvera",
          boxSize,
          isLight
            ? "bg-white text-heading shadow-sm"
            : "bg-heading text-white shadow-sm"
        )}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className={size === "lg" ? "h-8 w-8" : "h-5 w-5"}
        >
          <path
            d="M18 4L6 10.5V16.5C6 24.2 11.1 30.8 18 32.5C24.9 30.8 30 24.2 30 16.5V10.5L18 4Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 21.5L18 11.5L23.5 21.5M14.5 18.2H21.5"
            stroke="#FF6C48"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="leading-tight text-left">
        <span
          className={cn(
            "block font-semibold tracking-tight",
            titleSize,
            isLight ? "text-white" : "text-heading"
          )}
        >
          Aldermoor
        </span>
        <span
          className={cn(
            "block text-[11px] font-medium uppercase tracking-[0.14em]",
            isLight ? "text-white/75" : "text-body"
          )}
        >
          University
        </span>
      </span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="inline-flex items-center focus-visible:outline-2">
      {content}
    </Link>
  );
}

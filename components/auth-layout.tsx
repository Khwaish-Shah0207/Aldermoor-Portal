import Link from "next/link";
import { ArrowLeft, GraduationCap, ShieldCheck, BookOpenCheck, MessagesSquare } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { PortalEnter } from "@/components/motion";

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-[1.08fr_1fr]">
      {/* Left warm brown-red brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-heading p-12 text-white lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cream/10 blur-3xl"
        />

        <div className="relative flex items-center justify-between">
          <BrandLogo tone="light" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.06em] text-cream transition-colors hover:bg-brand hover:border-brand hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            University Home
          </Link>
        </div>

        <div className="relative space-y-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-cream">
              Academic Year 2026–27
            </span>
            <h2 className="mt-5 max-w-md text-4xl font-semibold leading-tight tracking-tight text-white">
              Your academic record, in one place.
            </h2>
          </div>
          <ul className="space-y-4 text-sm text-white/85">
            <li className="flex items-center gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white/10 text-brand">
                <GraduationCap className="h-4 w-4" />
              </span>
              Results, SGPA and CGPA as soon as they are published
            </li>
            <li className="flex items-center gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white/10 text-brand">
                <BookOpenCheck className="h-4 w-4" />
              </span>
              Re-examination, photocopy and revaluation applications
            </li>
            <li className="flex items-center gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white/10 text-brand">
                <MessagesSquare className="h-4 w-4" />
              </span>
              Support tickets and an AI assistant for quick answers
            </li>
            <li className="flex items-center gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white/10 text-brand">
                <ShieldCheck className="h-4 w-4" />
              </span>
              Secure sessions with server-side access control
            </li>
          </ul>
        </div>

        <p className="relative text-xs text-white/60">
          Aldermoor University · Fictional institution created for demonstration.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-col items-center justify-center p-6 sm:p-10">
        <PortalEnter className="w-full max-w-md rounded-[10px] border border-stroke bg-white p-7 shadow-elevated sm:p-9">
          <div className="mb-7 flex items-center justify-between lg:hidden">
            <BrandLogo tone="dark" size="sm" />
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-heading hover:text-brand"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-heading">{title}</h1>
          <p className="mb-6 mt-1.5 text-sm text-body">{subtitle}</p>
          {children}
          {footer && (
            <div className="mt-6 space-y-2 border-t border-stroke pt-5 text-center text-sm text-body">
              {footer}
            </div>
          )}
        </PortalEnter>
      </div>
    </div>
  );
}

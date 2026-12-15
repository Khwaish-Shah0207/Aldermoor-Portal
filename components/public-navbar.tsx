"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown, Menu, ShieldCheck, GraduationCap, X } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { cn } from "@/lib/utils";

export function PublicNavbar({
  variant = "hero",
  portalHref,
  portalLabel,
}: {
  variant?: "hero" | "light";
  portalHref?: string | null;
  portalLabel?: string | null;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isHeroTop = variant === "hero" && !scrolled && !mobileOpen;

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/#programmes", label: "Programmes" },
    { href: "/#services", label: "Portal Services" },
    { href: "/#faq", label: "FAQ" },
  ];

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-400 ease-eduvera",
        isHeroTop
          ? "border-b border-white/15 bg-ink/20 backdrop-blur-md"
          : "border-b border-stroke bg-white/95 backdrop-blur-md shadow-dropdown"
      )}
    >
      <div className="mx-auto flex max-w-[1300px] items-center justify-between px-5 py-3 lg:px-[30px]">
        <BrandLogo tone={isHeroTop ? "light" : "dark"} />

        {/* Desktop navigation (>= 1200px) */}
        <nav className="hidden items-center gap-10 xl:flex" aria-label="Public navigation">
          {navItems.map((item) => {
            const active = item.href === pathname;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm font-medium uppercase tracking-[0.06em] transition-colors duration-300 ease-eduvera",
                  isHeroTop
                    ? active
                      ? "text-brand"
                      : "text-white/90 hover:text-brand"
                    : active
                    ? "text-brand"
                    : "text-heading hover:text-brand"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Sign In / Portal action */}
        <div className="hidden items-center gap-3 xl:flex">
          {portalHref ? (
            <Link
              href={portalHref}
              className={cn(
                "edu-btn",
                isHeroTop ? "edu-btn--primary-hero" : "edu-btn--dark"
              )}
            >
              <span>{portalLabel ?? "Open Portal"}</span>
              <span className="edu-btn-icon">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ) : (
            <div
              className="relative"
              onMouseEnter={() => setSignInOpen(true)}
              onMouseLeave={() => setSignInOpen(false)}
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSignInOpen((v) => !v)}
                  aria-expanded={signInOpen}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-[10px] px-3.5 py-2.5 text-sm font-medium uppercase tracking-[0.05em] transition-colors duration-300",
                    isHeroTop
                      ? "text-white/90 hover:text-brand"
                      : "text-heading hover:text-brand"
                  )}
                >
                  <span>Portals</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform duration-300",
                      signInOpen && "rotate-180"
                    )}
                  />
                </button>
                <Link
                  href="/login"
                  className={cn(
                    "edu-btn",
                    isHeroTop ? "edu-btn--primary-hero" : "edu-btn--secondary"
                  )}
                >
                  <span>Sign In</span>
                  <span className="edu-btn-icon">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </div>

              {signInOpen && (
                <div className="absolute right-0 top-full pt-2">
                  <div
                    className={cn(
                      "w-64 rounded-[10px] p-3 shadow-dropdown",
                      isHeroTop
                        ? "border border-white/15 bg-heading text-white"
                        : "border border-stroke bg-white text-heading"
                    )}
                  >
                    <Link
                      href="/login"
                      className={cn(
                        "flex items-start gap-3 rounded-lg p-3 transition-colors",
                        isHeroTop ? "hover:bg-white/10" : "hover:bg-cream"
                      )}
                    >
                      <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                      <div>
                        <p className="text-sm font-semibold">Student Portal</p>
                        <p className={cn("text-xs", isHeroTop ? "text-white/75" : "text-body")}>
                          Results, re-exams, fees &amp; notices
                        </p>
                      </div>
                    </Link>
                    <Link
                      href="/admin/login"
                      className={cn(
                        "mt-1 flex items-start gap-3 rounded-lg p-3 transition-colors",
                        isHeroTop ? "hover:bg-white/10" : "hover:bg-cream"
                      )}
                    >
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                      <div>
                        <p className="text-sm font-semibold">Administration</p>
                        <p className={cn("text-xs", isHeroTop ? "text-white/75" : "text-body")}>
                          Faculty &amp; examination office sign in
                        </p>
                      </div>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile menu toggle (< 1200px) */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className={cn(
            "inline-flex h-10 w-10 items-center justify-center rounded-[10px] border transition-colors xl:hidden",
            isHeroTop
              ? "border-white/25 text-white hover:bg-white/10"
              : "border-stroke text-heading hover:bg-surface"
          )}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-stroke bg-white px-5 py-5 shadow-elevated xl:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-semibold uppercase tracking-[0.05em]",
                  pathname === item.href ? "bg-cream text-brand" : "text-heading hover:bg-surface"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-stroke pt-4">
            {portalHref ? (
              <Link
                href={portalHref}
                onClick={() => setMobileOpen(false)}
                className="edu-btn edu-btn--dark w-full"
              >
                <span>{portalLabel ?? "Open Portal"}</span>
                <span className="edu-btn-icon">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="edu-btn edu-btn--dark w-full"
                >
                  <span>Student Sign In</span>
                  <span className="edu-btn-icon">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
                <Link
                  href="/admin/login"
                  onClick={() => setMobileOpen(false)}
                  className="edu-btn edu-btn--secondary w-full"
                >
                  <span>Admin Sign In</span>
                  <span className="edu-btn-icon">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

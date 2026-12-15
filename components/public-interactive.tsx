"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Plus, GraduationCap, RotateCcw, Bell, Bot, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    id: "results",
    tag: "01 · Academic Records",
    title: "Instant Term Results & Transcripts",
    summary:
      "Access published semester marks, SGPA, and cumulative CGPA the moment the examination office releases them, with one-click official PDF transcripts.",
    highlights: ["Automated SGPA & CGPA breakdown", "Downloadable PDF marksheets", "Clear pass/fail subject indicators"],
    icon: GraduationCap,
  },
  {
    id: "reexam",
    tag: "02 · Examination Services",
    title: "Re-Examination, Photocopy & Revaluation",
    summary:
      "Apply online for supplementary examinations, answer-script photocopies, or paper revaluation with transparent fee calculation and instant receipts.",
    highlights: ["Eligible failed subjects auto-detected", "Simulated fee checkout & printable receipts", "Real-time application tracking"],
    icon: RotateCcw,
  },
  {
    id: "notices",
    tag: "03 · Campus Communication",
    title: "Official Notices & Support Desk",
    summary:
      "Stay informed with pinned examination schedules, academic circulars, and a direct threaded support ticket system with the university office.",
    highlights: ["Category-filtered university circulars", "Priority notices pinned to dashboard", "Threaded student–admin ticket replies"],
    icon: Bell,
  },
  {
    id: "assistant",
    tag: "04 · Guided Help",
    title: "24/7 Aldermoor AI Assistant",
    summary:
      "Get immediate answers about grading rules, re-examination deadlines, fee policies, and portal navigation from the built-in student assistant.",
    highlights: ["Trained on university exam & fee policies", "Available across every student page", "Zero wait time for common queries"],
    icon: Bot,
  },
];

export function FeatureTabs() {
  const [activeId, setActiveId] = useState(FEATURES[0].id);
  const current = FEATURES.find((f) => f.id === activeId) ?? FEATURES[0];
  const ActiveIcon = current.icon;

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[460px_1fr] lg:gap-14">
      {/* Left visual preview card */}
      <div className="relative overflow-hidden rounded-[10px] border border-stroke bg-heading p-8 text-white shadow-elevated lg:sticky lg:top-28 lg:min-h-[500px] flex flex-col justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand/20 blur-3xl"
        />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-cream">
            {current.tag}
          </span>
          <div className="mt-8 flex h-14 w-14 items-center justify-center rounded-[10px] bg-brand text-white shadow-sm">
            <ActiveIcon className="h-7 w-7" />
          </div>
          <h3 className="mt-6 text-2xl font-semibold tracking-tight text-white lg:text-3xl">
            {current.title}
          </h3>
          <p className="mt-4 text-base leading-[1.7] text-white/80">{current.summary}</p>
        </div>

        <ul className="relative mt-8 space-y-3 border-t border-white/15 pt-6">
          {current.highlights.map((h) => (
            <li key={h} className="flex items-center gap-2.5 text-sm text-cream">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" />
              <span>{h}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Right interactive accordion tabs */}
      <div className="flex flex-col justify-between gap-10 lg:pl-4">
        <div className="divide-y divide-stroke border-y border-stroke">
          {FEATURES.map((item) => {
            const isOpen = item.id === activeId;
            return (
              <div key={item.id} className="py-6">
                <button
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-[0.1em] text-brand">
                      {item.tag}
                    </span>
                    <span className="mt-1 block text-xl font-semibold tracking-tight text-heading lg:text-2xl">
                      {item.title}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border transition-all duration-400 ease-eduvera",
                      isOpen
                        ? "rotate-45 border-brand bg-brand text-white"
                        : "border-stroke bg-white text-heading hover:border-heading"
                    )}
                  >
                    <Plus className="h-5 w-5" />
                  </span>
                </button>
                <div className="edu-faq-panel" data-open={isOpen}>
                  <div>
                    <p className="pt-4 text-base leading-[1.7] text-body">{item.summary}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div>
          <Link href="/login" className="edu-btn edu-btn--dark">
            <span>Access Student Portal</span>
            <span className="edu-btn-icon">
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

const FAQS = [
  {
    q: "How do students sign in to the Aldermoor Portal?",
    a: "Use your assigned Student ID (for example, AU25CS001) and password on the Student Sign In page. If you have forgotten your password, you can request a reset link to your registered university email.",
  },
  {
    q: "When are semester examination results published?",
    a: "Results remain in draft while moderated by faculty and become visible on your dashboard and Results page as soon as the examination office publishes the term.",
  },
  {
    q: "Who is eligible for re-examination, photocopy, and revaluation?",
    a: "Students with published fail grades can register for re-examination once per subject. Photocopy and revaluation requests are available for any published subject result.",
  },
  {
    q: "How do university staff and administrators access the management console?",
    a: "Authorised staff sign in through the dedicated Administration Sign In page (/admin/login) using their Admin ID and credentials.",
  },
];

export function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-stroke border-t border-stroke">
      {FAQS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q} className="py-6">
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 text-left"
            >
              <span className="text-lg font-semibold tracking-tight text-heading lg:text-xl">
                {item.q}
              </span>
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border transition-all duration-400 ease-eduvera",
                  isOpen
                    ? "rotate-45 border-brand bg-brand text-white"
                    : "border-stroke bg-white text-heading"
                )}
              >
                <Plus className="h-4 w-4" />
              </span>
            </button>
            <div className="edu-faq-panel" data-open={isOpen}>
              <div>
                <p className="pt-3 text-base leading-[1.7] text-body">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function RotatingSeal({ size = 100, light = false }: { size?: number; light?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className="animate-edu-spin shrink-0"
    >
      <circle
        cx="60"
        cy="60"
        r="54"
        stroke={light ? "rgba(255,255,255,0.28)" : "rgba(111,53,51,0.2)"}
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <defs>
        <path
          id={`seal-path-${light ? "l" : "d"}`}
          d="M 60, 60 m -40, 0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0"
        />
      </defs>
      <text
        fill={light ? "#FFF2D8" : "#6F3533"}
        fontSize="8.8"
        fontWeight="600"
        letterSpacing="2.4"
      >
        <textPath href={`#seal-path-${light ? "l" : "d"}`}>
          ALDERMOOR UNIVERSITY · EST 1968 · EXCELLENCE ·
        </textPath>
      </text>
      <circle cx="60" cy="60" r="18" fill="#FF6C48" />
      <path
        d="M54 60L58.5 64.5L67 56"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

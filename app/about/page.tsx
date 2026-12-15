import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Award, BookOpenCheck, Compass, GraduationCap, Microscope, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { Reveal } from "@/components/motion";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Aldermoor University",
  description:
    "Discover Aldermoor University's mission, academic environment, research culture, and student-centred portal.",
};

const DISTINCTIONS = [
  {
    icon: Award,
    title: "Academic Charter",
    desc: "Founded in 1968 with an enduring commitment to independent scholarship.",
  },
  {
    icon: Microscope,
    title: "18 Research Labs",
    desc: "Dedicated undergraduate and postgraduate inquiry across core disciplines.",
  },
  {
    icon: GraduationCap,
    title: "96% Progression",
    desc: "Graduates advancing into leading industry roles and doctoral fellowships.",
  },
];

const RESEARCH_PILLARS = [
  {
    num: "01",
    title: "Interdisciplinary Research",
    desc: "Faculty and students collaborate across computing, quantitative economics, and applied sciences to tackle real-world challenges.",
  },
  {
    num: "02",
    title: "Outcome-Based Curriculum",
    desc: "Every semester combines foundational theory with laboratory studios, peer review, and transparent continuous assessment.",
  },
  {
    num: "03",
    title: "Dedicated Mentorship",
    desc: "Small seminar cohorts ensure every learner receives personal academic guidance from faculty advisors.",
  },
];

const WHY_CHOOSE = [
  {
    metric: "14 : 1",
    title: "Student-to-Faculty Ratio",
    desc: "Close academic mentorship in lectures, tutorials, and capstone research.",
  },
  {
    metric: "100%",
    title: "Digital Exam Transparency",
    desc: "Published marks, SGPA/CGPA, photocopy requests, and revaluation tracked online.",
  },
  {
    metric: "24 / 7",
    title: "Guided Student Support",
    desc: "Instant AI assistance paired with direct ticketed support from the university office.",
  },
];

export default async function AboutPage() {
  const user = await getCurrentUser();
  const portalHref = user?.status === "active" ? (user.role === "admin" ? "/admin" : "/student") : null;
  const portalLabel = user?.role === "admin" ? "Admin Console" : "Student Portal";

  return (
    <div className="min-h-screen bg-white text-body">
      <PublicNavbar variant="light" portalHref={portalHref} portalLabel={portalLabel} />

      {/* 1. ABOUT HERO */}
      <section className="px-5 pb-20 pt-36 md:px-[30px] lg:pb-[120px] lg:pt-[200px]">
        <div className="mx-auto max-w-[1300px] space-y-16 lg:space-y-20">
          <Reveal y={40} className="max-w-[780px] space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-heading">
              <span className="h-2 w-2 rounded-full bg-brand" />
              <span>About Aldermoor University</span>
            </div>
            <h1 className="type-heading-1">A community built around curiosity, rigour, and clarity.</h1>
            <p className="max-w-[640px] text-lg leading-[1.7] text-body">
              Aldermoor University brings together scholars, engineers, and educators in a supportive campus environment where academic standards and student wellbeing reinforce one another.
            </p>
            <div className="pt-2">
              <Link href={portalHref ?? "/login"} className="edu-btn edu-btn--dark">
                <span>{portalHref ? `Open ${portalLabel}` : "Sign In to Portal"}</span>
                <span className="edu-btn-icon">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </div>
          </Reveal>

          {/* 3 Distinctions separated by 1px stroke dividers */}
          <Reveal y={36} delay={150}>
            <div className="grid gap-8 border-y border-stroke py-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-stroke">
              {DISTINCTIONS.map((d, idx) => {
                const Icon = d.icon;
                return (
                  <div key={d.title} className={idx === 0 ? "md:pr-8" : "md:px-8"}>
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-cream text-heading">
                        <Icon className="h-5 w-5 text-brand" />
                      </span>
                      <h2 className="text-lg font-semibold text-heading">{d.title}</h2>
                    </div>
                    <p className="mt-3 text-sm leading-[1.7] text-body">{d.desc}</p>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. MISSION & VISION CREAM BAND (#FFF2D8) */}
      <section className="relative overflow-hidden bg-cream px-5 md:px-[30px]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 mx-auto max-w-[1300px]">
          <div className="grid h-full grid-cols-4">
            <div className="border-l border-heading/10" />
            <div className="border-l border-heading/10" />
            <div className="border-l border-heading/10" />
            <div className="border-x border-heading/10" />
          </div>
        </div>

        <div className="relative mx-auto max-w-[1300px] space-y-12 py-20 lg:py-[120px]">
          <Reveal y={40} className="max-w-[900px] space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-heading">
              <span className="h-2 w-2 rounded-full bg-brand" />
              <span>Mission &amp; Vision</span>
            </div>
            <h2 className="type-heading-2">
              To cultivate independent thinkers equipped with both deep disciplinary mastery and ethical judgement.
            </h2>
          </Reveal>

          <div className="grid items-center gap-10 lg:grid-cols-[500px_1fr] lg:gap-16">
            <Reveal y={40} delay={120}>
              <div className="relative overflow-hidden rounded-[10px] bg-heading p-8 text-white shadow-elevated">
                <Compass className="h-10 w-10 text-brand" />
                <p className="mt-6 text-2xl font-semibold leading-snug text-white">
                  “Higher education works best when students never have to guess where they stand.”
                </p>
                <p className="mt-4 text-sm text-cream/85">
                  Every grade, credit, and administrative workflow at Aldermoor is designed for transparency and fairness.
                </p>
              </div>
            </Reveal>

            <Reveal y={40} delay={220} className="max-w-md space-y-4">
              <h3 className="type-heading-5">A Campus Built for Focus</h3>
              <p className="text-base leading-[1.7] text-heading/85">
                Located along Oakridge Avenue, our campus pairs quiet reading rooms and modern computing studios with an integrated student portal that eliminates paperwork bottlenecks.
              </p>
              <p className="text-base leading-[1.7] text-heading/85">
                Students can review published results, request answer-script photocopies, or reach faculty support in minutes.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. RESEARCH & ACADEMIC ENVIRONMENT */}
      <section className="px-5 pb-16 pt-20 md:px-[30px] lg:pt-[120px]">
        <div className="mx-auto max-w-[1300px] space-y-14">
          <Reveal y={40} className="max-w-[680px] space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-heading">
              <span className="h-2 w-2 rounded-full bg-brand" />
              <span>Academic Environment</span>
            </div>
            <h2 className="type-heading-2">Structured for deep learning and discovery.</h2>
          </Reveal>

          <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            <Reveal y={40} delay={100}>
              <div className="rounded-[10px] border border-stroke bg-surface p-8 lg:p-12">
                <BookOpenCheck className="h-10 w-10 text-brand" />
                <h3 className="type-heading-4 mt-6">From First Lecture to Final Transcript</h3>
                <p className="mt-4 text-base leading-[1.7] text-body">
                  Our academic calendar, credit framework, and examination board operate on clear published standards—ensuring every student has timely feedback and fair pathways for reassessment.
                </p>
              </div>
            </Reveal>

            <div className="divide-y divide-stroke border-y border-stroke">
              {RESEARCH_PILLARS.map((item, idx) => (
                <Reveal key={item.num} delay={idx * 120} y={32} className="py-7">
                  <div className="flex items-start gap-5">
                    <span className="font-mono text-sm font-semibold text-brand">{item.num}</span>
                    <div className="space-y-2">
                      <h3 className="type-heading-5">{item.title}</h3>
                      <p className="text-base leading-[1.7] text-body">{item.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. WHY ALDERMOOR (3-COL CHOOSE CARDS) */}
      <section className="px-5 py-16 md:px-[30px]">
        <div className="mx-auto max-w-[1300px] space-y-12">
          <Reveal y={40} className="max-w-[550px] space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-heading">
              <span className="h-2 w-2 rounded-full bg-brand" />
              <span>Why Aldermoor</span>
            </div>
            <h2 className="type-heading-3">Built around the student experience.</h2>
          </Reveal>

          <div className="grid gap-5 md:grid-cols-3">
            {WHY_CHOOSE.map((card, idx) => (
              <Reveal key={card.title} delay={idx * 120} y={48}>
                <div className="flex h-full flex-col justify-between gap-10 border border-stroke bg-white p-8 transition-colors duration-400 hover:border-heading">
                  <p className="text-4xl font-semibold tracking-tight text-brand lg:text-5xl">
                    {card.metric}
                  </p>
                  <div className="space-y-2">
                    <h3 className="type-heading-5">{card.title}</h3>
                    <p className="text-sm leading-[1.7] text-body">{card.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CAMPUS LIFE MARQUEE */}
      <section className="overflow-hidden py-12">
        <div className="animate-edu-gallery flex items-center gap-6">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-6 pr-6">
              {[
                "Oakridge Main Library",
                "Computing & AI Studios",
                "Annual Research Symposium",
                "Examination & Records Office",
                "Student Commons",
              ].map((label, i) => (
                <div
                  key={`${dup}-${label}`}
                  className={`flex h-44 w-72 shrink-0 flex-col justify-between rounded-[10px] p-6 ${
                    i % 2 === 0 ? "bg-cream text-heading" : "bg-heading text-white"
                  }`}
                >
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-brand">
                    Campus Highlight
                  </span>
                  <p className="text-xl font-semibold tracking-tight">{label}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* 6. DUAL-BOX CTA */}
      <section className="px-5 pb-20 pt-10 md:px-[30px] lg:pb-[120px]">
        <div className="mx-auto grid max-w-[1300px] gap-5 lg:grid-cols-[400px_1fr]">
          <Reveal y={40}>
            <div className="flex h-full flex-col justify-between gap-14 bg-heading p-8 text-white lg:p-10">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                  Administration
                </p>
                <h3 className="type-heading-4 !text-white">Faculty &amp; Exam Office</h3>
                <p className="text-sm leading-[1.7] text-white/80">
                  Manage student cohorts, enter marks, publish term results, and respond to support tickets.
                </p>
              </div>
              <Link href="/admin/login" className="edu-btn edu-btn--primary-hero w-full">
                <span>Admin Sign In</span>
                <span className="edu-btn-icon">
                  <ShieldCheck className="h-4 w-4" />
                </span>
              </Link>
            </div>
          </Reveal>

          <Reveal y={40} delay={150}>
            <div className="flex h-full flex-col justify-between gap-14 border border-stroke bg-white p-8 lg:p-10">
              <div className="max-w-xl space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                  Student Portal
                </p>
                <h3 className="type-heading-4">
                  Sign in with your Student ID to view results, notices, and exam services.
                </h3>
              </div>
              <div>
                <Link href={portalHref ?? "/login"} className="edu-btn edu-btn--secondary">
                  <span>{portalHref ? `Open ${portalLabel}` : "Student Sign In"}</span>
                  <span className="edu-btn-icon">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

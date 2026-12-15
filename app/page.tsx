import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Compass,
  GraduationCap,
  Layers,
  Microscope,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { FeatureTabs, FaqAccordion, RotatingSeal } from "@/components/public-interactive";
import { AnimatedCounter, HeroTextReveal, Reveal } from "@/components/motion";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Aldermoor University · Academic Excellence & Student Portal",
  description:
    "Explore Aldermoor University programmes, campus life, and access the official Student and Administration portals.",
};

const PILLARS = [
  {
    num: "01",
    title: "Academic Rigour",
    body: "Outcome-driven undergraduate and postgraduate programmes built with leading research faculty.",
    icon: BookOpen,
    offset: "lg:mt-0",
  },
  {
    num: "02",
    title: "Transparent Records",
    body: "Instant term-wise SGPA, CGPA, and downloadable official transcripts as soon as results publish.",
    icon: GraduationCap,
    offset: "lg:mt-[30px]",
  },
  {
    num: "03",
    title: "Streamlined Services",
    body: "Unified digital workflows for re-examinations, script photocopies, revaluation, and fee receipts.",
    icon: Layers,
    offset: "lg:mt-[60px]",
  },
  {
    num: "04",
    title: "Connected Support",
    body: "Direct threaded support tickets with the university office alongside an always-on AI assistant.",
    icon: Sparkles,
    offset: "lg:mt-[90px]",
  },
];

const PROGRAMMES = [
  {
    code: "School of Computing",
    title: "Computer Science & Engineering",
    desc: "Algorithms, distributed systems, machine intelligence, and software architecture taught in modern studio labs.",
    credits: "8 Semesters · B.Tech / B.Sc",
  },
  {
    code: "School of Commerce",
    title: "Business & Applied Economics",
    desc: "Quantitative finance, organizational strategy, and global trade analytics with real-world case symposia.",
    credits: "6 Semesters · BBA / B.Com",
  },
  {
    code: "School of Sciences",
    title: "Natural & Applied Sciences",
    desc: "Foundational physics, computational mathematics, and biotechnology with dedicated undergraduate research.",
    credits: "6–8 Semesters · B.Sc (Hons)",
  },
];

const PARTNERS = [
  "Aldermoor Research Trust",
  "Northbridge Computing Lab",
  "Civic Science Council",
  "Meridian Academic Press",
  "Oakridge Fellowship",
  "Global Scholars Network",
  "Institute of Applied Data",
  "Heritage Library Consortium",
];

const QUALITY_TAGS = [
  { label: "Outcome-Based Learning", active: true },
  { label: "Verified Transcripts", active: false },
  { label: "Dedicated Mentorship", active: false },
  { label: "Digital Campus", active: true },
];

export default async function HomePage() {
  const user = await getCurrentUser();
  const portalHref = user?.status === "active" ? (user.role === "admin" ? "/admin" : "/student") : null;
  const portalLabel = user?.role === "admin" ? "Admin Console" : "Student Portal";

  return (
    <div className="min-h-screen bg-white text-body">
      <PublicNavbar variant="hero" portalHref={portalHref} portalLabel={portalLabel} />

      {/* 1. HERO SECTION */}
      <section className="relative flex min-h-[92vh] items-end overflow-hidden bg-ink px-5 pb-16 pt-36 md:px-[30px] md:pb-20">
        {/* Full-bleed uploaded campus hero background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "url('/images/hero-campus.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(6, 6, 6, 0.18) 0%, rgba(6, 6, 6, 0.35) 48%, rgba(6, 6, 6, 0.82) 100%)",
          }}
        />
        {/* Subtle architectural grid lines */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 mx-auto max-w-[1300px] px-[30px] opacity-15">
          <div className="grid h-full grid-cols-4">
            <div className="border-l border-white/40" />
            <div className="border-l border-white/40" />
            <div className="border-l border-white/40" />
            <div className="border-x border-white/40" />
          </div>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1300px]">
          <div className="grid items-end gap-12 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-cream backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-brand" />
                Aldermoor University · Est. 1968
              </span>
              <h1 className="type-heading-1 !text-white">
                <HeroTextReveal text="Shaping minds. Defining futures." />
              </h1>
            </div>

            <Reveal y={44} delay={150} duration={800} className="max-w-[460px] space-y-7 lg:justify-self-end">
              <p className="text-lg leading-[1.7] text-white/85">
                An independent centre of higher learning uniting scholarly inquiry, modern laboratories, and a unified digital portal for every student and faculty member.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link href={portalHref ?? "/login"} className="edu-btn edu-btn--primary-hero">
                  <span>{portalHref ? `Open ${portalLabel}` : "Student Sign In"}</span>
                  <span className="edu-btn-icon">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 border-b border-brand pb-1 text-sm font-semibold uppercase tracking-[0.06em] text-white transition-colors hover:text-brand"
                >
                  <span>Explore Aldermoor</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              {!portalHref && (
                <p className="text-xs text-white/65">
                  University staff?{" "}
                  <Link href="/admin/login" className="font-medium text-cream underline underline-offset-4 hover:text-brand">
                    Sign in to Administration
                  </Link>
                </p>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      {/* 2. ABOUT & STAGGERED PILLARS SECTION */}
      <section className="relative overflow-hidden px-5 py-20 md:px-[30px] lg:py-[120px]">
        <div className="mx-auto max-w-[1360px] space-y-16 lg:space-y-20">
          <div className="grid items-center gap-10 lg:grid-cols-[240px_1fr] lg:gap-12">
            <Reveal y={30} className="flex justify-start">
              <RotatingSeal size={200} />
            </Reveal>
            <Reveal y={40} delay={120} className="max-w-[900px] space-y-5 lg:pl-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-heading">
                <span className="h-2 w-2 rounded-full bg-brand" />
                <span>About Our Campus</span>
              </div>
              <h2 className="type-heading-2">
                Where academic tradition meets a clear, student-first digital campus.
              </h2>
              <p className="max-w-[700px] text-lg leading-[1.7] text-body">
                From first-semester enrolment to final graduation transcripts, Aldermoor University gives students and faculty one dependable platform for records, examinations, and campus notices.
              </p>
            </Reveal>
          </div>

          {/* 4 Staggered About Cards (0px, 30px, 60px, 90px offsets on desktop) */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-start">
            {PILLARS.map((p, idx) => {
              const Icon = p.icon;
              return (
                <Reveal key={p.num} delay={idx * 120} y={48} className={p.offset}>
                  <article className="group flex h-full flex-col justify-between gap-14 rounded-none border border-stroke bg-white p-7 shadow-elevated transition-transform duration-500 ease-eduvera hover:-translate-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-[10px] bg-cream text-heading transition-colors duration-400 group-hover:bg-brand group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs font-semibold text-body">{p.num}</span>
                    </div>
                    <div className="space-y-3">
                      <h3 className="type-heading-5">{p.title}</h3>
                      <p className="text-sm leading-[1.7] text-body">{p.body}</p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. TICKER MARQUEE SECTION */}
      <section className="overflow-hidden border-y border-stroke bg-surface py-6">
        <div className="animate-edu-marquee flex items-center gap-14">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-14 pr-14">
              {[
                "ALDERMOOR UNIVERSITY",
                "ACADEMIC EXCELLENCE",
                "TRANSPARENT EXAMINATIONS",
                "STUDENT PORTAL",
                "EST. 1968",
              ].map((phrase) => (
                <div key={`${dup}-${phrase}`} className="flex items-center gap-10">
                  <span className="whitespace-nowrap text-2xl font-semibold tracking-tight text-heading md:text-4xl">
                    {phrase}
                  </span>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-stroke bg-white text-brand">
                    <Compass className="h-5 w-5" />
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* 4. INTERACTIVE FEATURE TABS SECTION */}
      <section id="services" className="px-5 py-20 md:px-[30px] lg:py-[120px]">
        <div className="mx-auto max-w-[1300px] space-y-14 lg:space-y-20">
          <Reveal y={40} className="max-w-[680px] space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-heading">
              <span className="h-2 w-2 rounded-full bg-brand" />
              <span>Digital Portal Capabilities</span>
            </div>
            <h2 className="type-heading-2">Everything you need for your academic journey.</h2>
          </Reveal>

          <Reveal y={40} delay={150}>
            <FeatureTabs />
          </Reveal>
        </div>
      </section>

      {/* 5. QUALITY / CAMPUS ENVIRONMENT CREAM BAND (#FFF2D8) */}
      <section className="relative overflow-hidden bg-cream px-5 md:px-[30px]">
        {/* 4 vertical architectural guide lines */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 mx-auto max-w-[1300px]">
          <div className="grid h-full grid-cols-4">
            <div className="border-l border-heading/10" />
            <div className="border-l border-heading/10" />
            <div className="border-l border-heading/10" />
            <div className="border-x border-heading/10" />
          </div>
        </div>

        <div className="relative mx-auto max-w-[1300px] py-20 lg:py-[120px]">
          <Reveal y={40} className="max-w-[1100px] space-y-8">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-heading">
              <span className="h-2 w-2 rounded-full bg-brand" />
              <span>The Aldermoor Standard</span>
            </div>
            <h2 className="type-heading-2">
              Designed for clarity, built for academic integrity, and centred on every student’s progress.
            </h2>
            <div className="flex flex-wrap gap-3 pt-2">
              {QUALITY_TAGS.map((tag) => (
                <span
                  key={tag.label}
                  className={
                    tag.active
                      ? "rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm"
                      : "rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-heading border border-heading/15"
                  }
                >
                  {tag.label}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. ANIMATED STATS COUNTER SECTION */}
      <section className="px-5 py-20 md:px-[30px] lg:py-[120px]">
        <div className="mx-auto max-w-[1300px] space-y-14">
          <Reveal y={40} className="max-w-[740px] space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-heading">
              <span className="h-2 w-2 rounded-full bg-brand" />
              <span>University in Numbers</span>
            </div>
            <h2 className="type-heading-2">Measurable commitment to student outcomes.</h2>
          </Reveal>

          <div className="grid gap-5 md:grid-cols-3">
            <Reveal delay={100} y={40}>
              <div className="flex h-full min-h-[280px] flex-col justify-between border border-stroke bg-white p-8 lg:p-10">
                <div className="flex h-14 w-14 items-center justify-center rounded-[10px] bg-surface text-heading">
                  <Users className="h-7 w-7 text-brand" />
                </div>
                <div className="mt-12">
                  <p className="text-5xl font-semibold tracking-tight text-heading lg:text-6xl">
                    <AnimatedCounter end={4800} suffix="+" />
                  </p>
                  <p className="mt-2 text-base text-body">Enrolled undergraduate &amp; postgraduate scholars</p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={250} y={40}>
              <div className="flex h-full min-h-[280px] flex-col justify-between bg-cream p-8 lg:p-10">
                <div className="flex h-14 w-14 items-center justify-center rounded-[10px] bg-white text-heading">
                  <Award className="h-7 w-7 text-brand" />
                </div>
                <div className="mt-12">
                  <p className="text-5xl font-semibold tracking-tight text-heading lg:text-6xl">
                    <AnimatedCounter end={96} suffix="%" />
                  </p>
                  <p className="mt-2 text-base text-heading/80">Graduate placement &amp; higher-study progression</p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={400} y={40}>
              <div className="flex h-full min-h-[280px] flex-col justify-between border border-stroke bg-white p-8 lg:p-10">
                <div className="flex h-14 w-14 items-center justify-center rounded-[10px] bg-surface text-heading">
                  <Microscope className="h-7 w-7 text-brand" />
                </div>
                <div className="mt-12">
                  <p className="text-5xl font-semibold tracking-tight text-heading lg:text-6xl">
                    <AnimatedCounter end={18} />
                  </p>
                  <p className="mt-2 text-base text-body">Interdisciplinary research centres &amp; laboratories</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 7. SHOWCASE BANNER WITH ROTATING EMBLEM */}
      <section className="relative overflow-hidden bg-heading-dark px-5 py-24 text-white md:px-[30px] lg:py-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,6,6,0.15) 0%, rgba(6,6,6,0.55) 65%, #060606 100%)",
          }}
        />
        <div className="relative mx-auto flex max-w-[1232px] flex-col items-start justify-between gap-10 border border-white/15 bg-white/[0.03] p-8 backdrop-blur-sm md:flex-row md:items-center md:p-12">
          <div className="max-w-xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
              Academic Year 2026–27
            </p>
            <h2 className="type-heading-3 !text-white">
              Transparent examination workflows, from mark entry to official transcript.
            </h2>
            <p className="text-base leading-[1.7] text-white/75">
              Faculty publish moderated results securely while students track every semester, fee receipt, and support request in real time.
            </p>
          </div>
          <RotatingSeal size={116} light />
        </div>
      </section>

      {/* 8. ACADEMIC PROGRAMMES SECTION */}
      <section id="programmes" className="px-5 py-20 md:px-[30px] lg:py-[120px]">
        <div className="mx-auto max-w-[1300px] space-y-14">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal y={40} className="max-w-[700px] space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-heading">
                <span className="h-2 w-2 rounded-full bg-brand" />
                <span>Academic Faculties</span>
              </div>
              <h2 className="type-heading-2">Focused programmes across three schools.</h2>
            </Reveal>
            <Link href="/about" className="edu-btn edu-btn--secondary">
              <span>About Our Schools</span>
              <span className="edu-btn-icon">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {PROGRAMMES.map((prog, idx) => (
              <Reveal key={prog.title} delay={idx * 120} y={40}>
                <article className="group flex h-full flex-col justify-between border border-stroke bg-white p-8 transition-all duration-500 ease-eduvera hover:border-heading">
                  <div className="space-y-4">
                    <span className="inline-block rounded-full bg-cream px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-heading">
                      {prog.code}
                    </span>
                    <h3 className="type-heading-5">{prog.title}</h3>
                    <p className="text-sm leading-[1.7] text-body">{prog.desc}</p>
                  </div>
                  <div className="mt-8 flex items-center justify-between border-t border-stroke pt-5 text-xs font-semibold uppercase tracking-[0.06em] text-heading">
                    <span>{prog.credits}</span>
                    <Building2 className="h-4 w-4 text-brand transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9. PARTNER & ACCREDITATION 4-COL BORDERED GRID */}
      <section className="px-5 pb-20 md:px-[30px] lg:pb-[120px]">
        <div className="mx-auto max-w-[1300px] space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-heading">
            <span className="h-2 w-2 rounded-full bg-brand" />
            <span>Academic &amp; Research Affiliations</span>
          </div>
          <div className="grid grid-cols-2 border-l border-t border-stroke md:grid-cols-4">
            {PARTNERS.map((name) => (
              <div
                key={name}
                className="flex items-center justify-center border-b border-r border-stroke px-5 py-10 text-center transition-colors duration-300 hover:bg-cream/50"
              >
                <span className="text-sm font-semibold tracking-tight text-heading/80">{name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. FAQ & PORTAL ACCESS SECTION (#F3F3F3) */}
      <section id="faq" className="bg-surface px-5 py-20 md:px-[30px] lg:py-[120px]">
        <div className="mx-auto grid max-w-[1300px] gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <Reveal y={40} className="space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-heading">
                <span className="h-2 w-2 rounded-full bg-brand" />
                <span>Common Questions</span>
              </div>
              <h2 className="type-heading-3">Portal &amp; examination guide.</h2>
            </div>
            <FaqAccordion />
          </Reveal>

          {/* Portal Sign-In Card */}
          <Reveal y={40} delay={150} className="lg:self-start">
            <div className="rounded-[10px] border border-stroke bg-white p-8 shadow-elevated lg:p-10">
              <span className="inline-flex items-center gap-2 rounded-full bg-cream px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-heading">
                Direct Portal Access
              </span>
              <h3 className="type-heading-4 mt-5">Sign in to Aldermoor Portal</h3>
              <p className="mt-3 text-base leading-[1.7] text-body">
                Choose your role below to continue to the existing, secure Aldermoor University authentication flow.
              </p>

              <div className="mt-8 space-y-4">
                <Link
                  href="/login"
                  className="flex items-center justify-between rounded-[10px] border border-heading bg-heading p-5 text-white transition-colors duration-400 hover:border-brand hover:bg-brand"
                >
                  <div className="flex items-center gap-4">
                    <GraduationCap className="h-6 w-6 shrink-0" />
                    <div>
                      <p className="font-semibold">Student Portal</p>
                      <p className="text-xs text-white/80">View results, apply for re-exams &amp; pay fees</p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0" />
                </Link>

                <Link
                  href="/admin/login"
                  className="flex items-center justify-between rounded-[10px] border border-stroke bg-white p-5 text-heading transition-colors duration-400 hover:border-heading hover:bg-cream"
                >
                  <div className="flex items-center gap-4">
                    <ShieldCheck className="h-6 w-6 shrink-0 text-brand" />
                    <div>
                      <p className="font-semibold">Administration Console</p>
                      <p className="text-xs text-body">Manage students, publish results &amp; notices</p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 11. DUAL-BOX CTA SECTION */}
      <section className="px-5 py-20 md:px-[30px] lg:py-[120px]">
        <div className="mx-auto grid max-w-[1300px] gap-5 lg:grid-cols-[420px_1fr]">
          <Reveal y={40}>
            <div className="flex h-full flex-col justify-between gap-16 bg-heading p-8 text-white lg:p-10">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                  Student &amp; Staff Access
                </p>
                <h3 className="type-heading-4 !text-white">Ready to check your academic record?</h3>
              </div>
              <Link href={portalHref ?? "/login"} className="edu-btn edu-btn--primary-hero w-full">
                <span>{portalHref ? `Go to ${portalLabel}` : "Sign In Now"}</span>
                <span className="edu-btn-icon">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </div>
          </Reveal>

          <Reveal y={40} delay={150}>
            <div className="flex h-full flex-col justify-between gap-16 border border-stroke bg-white p-8 lg:p-10">
              <div className="max-w-xl space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                  About Aldermoor
                </p>
                <h3 className="type-heading-4">
                  Learn more about our university mission, research environment, and student experience.
                </h3>
              </div>
              <div>
                <Link href="/about" className="edu-btn edu-btn--secondary">
                  <span>Read Our Story</span>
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

import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

export function PublicFooter() {
  return (
    <footer className="px-5 pb-12 pt-4 md:px-[30px] md:pb-16 xl:pb-8">
      <div className="mx-auto max-w-[1300px] border-t border-stroke pt-16 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          {/* Left: Brand & Campus Info */}
          <div className="space-y-8">
            <BrandLogo tone="dark" size="lg" />
            <p className="max-w-md text-base leading-[1.7] text-body">
              Aldermoor University combines rigorous interdisciplinary scholarship with a transparent, student-first digital campus experience.
            </p>
            <div className="grid gap-4 text-sm text-body sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>Oakridge Avenue, Aldermoor Campus, AL4 8UT</span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-brand" />
                  <span>+44 (0) 1223 555 019</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-brand" />
                  <span>office@aldermoor.edu</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Multi-column Menu */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:justify-self-end lg:gap-14">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-heading">University</p>
              <ul className="space-y-3 text-sm text-body">
                <li>
                  <Link href="/" className="transition-colors duration-300 hover:text-brand">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="transition-colors duration-300 hover:text-brand">
                    About Aldermoor
                  </Link>
                </li>
                <li>
                  <Link href="/#programmes" className="transition-colors duration-300 hover:text-brand">
                    Programmes
                  </Link>
                </li>
                <li>
                  <Link href="/#faq" className="transition-colors duration-300 hover:text-brand">
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-heading">Portals</p>
              <ul className="space-y-3 text-sm text-body">
                <li>
                  <Link href="/login" className="transition-colors duration-300 hover:text-brand">
                    Student Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/admin/login" className="transition-colors duration-300 hover:text-brand">
                    Admin Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/forgot-password" className="transition-colors duration-300 hover:text-brand">
                    Reset Password
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-heading">Student Desk</p>
              <ul className="space-y-3 text-sm text-body">
                <li>
                  <Link href="/#services" className="transition-colors duration-300 hover:text-brand">
                    Results &amp; CGPA
                  </Link>
                </li>
                <li>
                  <Link href="/#services" className="transition-colors duration-300 hover:text-brand">
                    Re-examination
                  </Link>
                </li>
                <li>
                  <Link href="/#services" className="transition-colors duration-300 hover:text-brand">
                    Support Tickets
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-stroke pt-6 text-xs text-body sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Aldermoor University. Fictional academic institution for demonstration.</p>
          <p className="font-medium text-heading">Academic Year 2026–27 · Examination &amp; Student Portal</p>
        </div>
      </div>
    </footer>
  );
}

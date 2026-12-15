import { Link } from "react-router-dom";
import { ArrowRight, Mail } from "lucide-react";
import { Button } from "./Button";
import { Logo } from "./Logo";

const CONTACT_EMAIL = "principal@vvce.ac.in";

export function Contact() {
  return (
    <section id="contact" className="pb-20 sm:pb-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-navy-deep p-8 sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-navy-muted">
              Ready for Accreditation?
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-navy-deep-foreground sm:text-4xl">
              Transform your accreditation process today.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-navy-muted">
              Log in to the Accredify AI portal to upload reports, verify attendance, and download audit-ready compliance sheets.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Button asChild variant="onDark" size="xl">
              <Link to="/login">
                Access Portal <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="flex items-center gap-2 text-sm font-medium text-navy-muted transition-colors hover:text-navy-deep-foreground"
            >
              <Mail className="h-4 w-4" /> {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

const FOOTER_LINKS = [
  { href: "#modules", label: "Document Automation" },
  { href: "#challenges", label: "Audit Intelligence" },
  { href: "#workflow", label: "Workflow" },
  { href: "#roles", label: "User Roles" },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Document automation, attendance verification, and NAAC/NBA report generation for higher education.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Footer">
          {FOOTER_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/login"
            className="text-sm font-medium text-highlight transition-colors hover:underline"
          >
            Staff & Admin Sign In →
          </Link>
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-muted-foreground sm:px-6 flex justify-between items-center">
          <span>© {new Date().getFullYear()} Accredify AI · Vidyavardhaka College of Engineering. All rights reserved.</span>
          <span className="font-mono text-[10px]">NAAC & NBA Compliance Engine</span>
        </p>
      </div>
    </footer>
  );
}

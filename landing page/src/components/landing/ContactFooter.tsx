import { ArrowRight, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";

const CONTACT_EMAIL = "hello@accredify.ai";

export function Contact() {
  return (
    <section id="contact" className="pb-20 sm:pb-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-navy-deep p-8 sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-navy-muted">
              Contact
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-navy-deep-foreground sm:text-4xl">
              Preparing for your next accreditation?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-navy-muted">
              Tell us about your institution and we'll set up a walkthrough of all three modules.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Button asChild variant="onDark" size="xl">
              <a href={`mailto:${CONTACT_EMAIL}?subject=Get%20started%20with%20Accredify%20AI`}>
                Get Started <ArrowRight />
              </a>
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
  { href: "#document-automation", label: "Document Automation" },
  { href: "#accreditation-management", label: "Accreditation Management" },
  { href: "#report-generation", label: "Report Generation" },
];

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Document automation, accreditation management and report generation for higher education.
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
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-muted-foreground sm:px-6">
          © {new Date().getFullYear()} Accredify AI. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

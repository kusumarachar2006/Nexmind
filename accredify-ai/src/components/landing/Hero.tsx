import { Link } from "react-router-dom";
import { ArrowRight, FileBarChart, FolderCheck, ScanText } from "lucide-react";
import { Button } from "./Button";
import { HeroIllustration } from "./HeroIllustration";

const PILLARS = [
  { icon: ScanText, label: "Document Automation" },
  { icon: FolderCheck, label: "Accreditation Management" },
  { icon: FileBarChart, label: "Report Generation" },
];

export function Hero() {
  return (
    <section id="top" className="bg-hero">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pb-28 lg:pt-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-highlight-soft bg-card px-3 py-1 text-xs font-semibold text-accent-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-highlight" />
            Vidyavardhaka College of Engineering
          </p>
          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-[3.2rem]">
            From Documents to <span className="text-highlight">Accreditation-Ready</span> Reports.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Automate document processing, verify attendance rosters, detect missing evidence, and generate consolidated NAAC & NBA compliance reports — all in one intelligent platform.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="hero" size="xl">
              <Link to="/login">
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="heroOutline" size="xl">
              <a href="#modules">Explore Modules</a>
            </Button>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3">
            {PILLARS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <span className="grid h-7 w-7 place-items-center rounded-md bg-accent text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
        <HeroIllustration />
      </div>
    </section>
  );
}

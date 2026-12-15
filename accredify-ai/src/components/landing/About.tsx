import { Building2, ClipboardList, FileStack } from "lucide-react";

const FACTS = [
  { icon: FileStack, text: "Brings scattered departmental files into one secure platform" },
  { icon: ClipboardList, text: "Automates NAAC Criteria (2, 3, 5, 6) & NBA Tier-1 structures" },
  { icon: Building2, text: "Engineered specifically for VVCE faculty and IQAC coordinators" },
];

export function About() {
  return (
    <section id="about" className="py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-highlight">
            About Accredify AI
          </p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Accreditation prep, without the paper chase.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Preparing for institutional audits like NAAC and NBA means collecting and verifying hundreds of event documents from multiple engineering departments. Accredify AI audits these records, verifies attendance and signatures, and generates the exact consolidated reports reviewers expect.
          </p>
        </div>
        <ul className="grid gap-4 self-center">
          {FACTS.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="card-lift flex items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-card"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-[15px] font-medium text-foreground">{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { CoreModules } from "@/components/landing/CoreModules";
import { DocumentChallenges } from "@/components/landing/DocumentChallenges";
import { Workflow } from "@/components/landing/Workflow";
import { About } from "@/components/landing/About";
import { Benefits } from "@/components/landing/Benefits";
import { Roles } from "@/components/landing/Roles";
import { Contact, Footer } from "@/components/landing/ContactFooter";

const TITLE = "Accredify AI — From Documents to Accreditation-Ready Reports";
const DESCRIPTION =
  "Automate document processing, organize accreditation evidence and generate reports — all in one intelligent platform.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <CoreModules />
        <DocumentChallenges />
        <Workflow />
        <About />
        <Benefits />
        <Roles />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

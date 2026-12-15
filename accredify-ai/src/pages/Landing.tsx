import { Header } from "../components/landing/Header";
import { Hero } from "../components/landing/Hero";
import { CoreModules } from "../components/landing/CoreModules";
import { DocumentChallenges } from "../components/landing/DocumentChallenges";
import { Workflow } from "../components/landing/Workflow";
import { About } from "../components/landing/About";
import { Benefits } from "../components/landing/Benefits";
import { Roles } from "../components/landing/Roles";
import { Contact, Footer } from "../components/landing/ContactFooter";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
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

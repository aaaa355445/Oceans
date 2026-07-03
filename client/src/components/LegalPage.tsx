import { Link } from "wouter";
import { ArrowLeft, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface LegalSection {
  title: string;
  body: string[];
}

interface LegalPageProps {
  eyebrow: string;
  title: string;
  lastUpdated: string;
  intro: string;
  sections: LegalSection[];
  testId: string;
}

export default function LegalPage({
  eyebrow,
  title,
  lastUpdated,
  intro,
  sections,
  testId,
}: LegalPageProps) {
  return (
    <main
      className="mx-auto max-w-3xl px-6 py-16 md:py-24"
      data-testid={testId}
    >
      <Link href="/">
        <Button
          variant="ghost"
          size="sm"
          className="mb-8 -ml-2 gap-2"
          data-testid="button-back-home"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Button>
      </Link>

      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/60 bg-card px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
        <FileText className="h-3.5 w-3.5" />
        {eyebrow}
      </div>

      <h1
        className="text-4xl font-bold tracking-tight text-foreground md:text-5xl"
        data-testid="text-legal-title"
      >
        {title}
      </h1>

      <p className="mt-4 text-sm text-muted-foreground">
        Last updated: {lastUpdated}
      </p>

      <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
        {intro}
      </p>

      <div className="mt-12 space-y-10">
        {sections.map((section, i) => (
          <div key={section.title} data-testid={`legal-section-${i + 1}`}>
            <h2 className="text-lg font-semibold text-foreground md:text-xl">
              {section.title}
            </h2>
            {section.body.map((paragraph, j) => (
              <p
                key={j}
                className="mt-2 leading-relaxed text-muted-foreground"
              >
                {paragraph}
              </p>
            ))}
          </div>
        ))}
      </div>

      <div className="mt-14 rounded-2xl border border-border/50 bg-card/50 p-8 text-center">
        <h3 className="text-lg font-semibold text-foreground">
          Questions about this policy?
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Reach out and we'll be happy to help.
        </p>
        <Link href="/contact" className="mt-6 inline-block">
          <Button data-testid="button-legal-contact">Contact us</Button>
        </Link>
      </div>
    </main>
  );
}

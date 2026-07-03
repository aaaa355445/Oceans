import { ArrowRight, Send, ShieldCheck, KeyRound } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const steps = [
  {
    number: "01",
    icon: Send,
    title: "Request your invite",
    description:
      "Apply through our form, or come referred by a current Oceans member.",
  },
  {
    number: "02",
    icon: ShieldCheck,
    title: "We verify your fit",
    description:
      "We confirm you're an active VC or PE investor deploying capital in India — and that you'll add to the room.",
  },
  {
    number: "03",
    icon: KeyRound,
    title: "Claim your seat",
    description:
      "Once approved, secure your place with a one-time founding fee.",
  },
];

export default function Exclusivity() {
  return (
    <section className="border-t border-border/40" data-testid="section-exclusivity">
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground">
              How to join
            </p>
            <h3
              className="mt-3 text-3xl font-bold tracking-tight text-foreground md:text-4xl"
              data-testid="text-criteria-title"
            >
              Three steps.
            </h3>
          </div>

          <div className="relative mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
            <div className="pointer-events-none absolute left-0 right-0 top-8 hidden h-px bg-gradient-to-r from-transparent via-border to-transparent md:block" />

            {steps.map((step) => (
              <div
                key={step.title}
                className="relative flex flex-col items-center text-center"
                data-testid={`step-${step.number}`}
              >
                <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-border/60 bg-background shadow-sm">
                  <step.icon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-blue-600/70 dark:text-blue-400/70">
                  Step {step.number}
                </p>
                <h4 className="mt-2 text-lg font-semibold text-foreground md:text-xl">
                  {step.title}
                </h4>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-16 flex justify-center">
            <Button asChild size="lg" className="group gap-2" data-testid="button-request-invite-exclusivity">
              <Link href="/checkout">
                Apply for Membership
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

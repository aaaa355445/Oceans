import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Check,
  Network,
  CalendarHeart,
  MessageSquareLock,
} from "lucide-react";

const perks = [
  {
    icon: Network,
    title: "Verified access to ~400 investors",
    description:
      "Hand-verified VC & PE investors from 350+ funds. One introduction can change everything.",
  },
  {
    icon: MessageSquareLock,
    title: "A private WhatsApp circle",
    description:
      "Ask anything and get real help, fast — from people who've already been there.",
  },
  {
    icon: CalendarHeart,
    title: "Member-only events & dinners",
    description:
      "Closed-door gatherings with the people actually deploying capital in India.",
  },
];

export default function Membership() {
  return (
    <section
      className="relative overflow-hidden border-t border-border/40 bg-foreground text-background"
      data-testid="section-membership"
    >
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-6 py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <h2
            className="text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl"
            data-testid="text-membership-title"
          >
            We don't make
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              big promises.
            </span>
          </h2>

          <p
            className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-background/70 md:text-xl"
            data-testid="text-membership-subtitle"
          >
            We believe in doing the basics right, over and over again — a community
            of genuinely helpful people who want to help you, and will. Always in
            search of the best minds in Indian venture. Always a culture of zero spam.
          </p>
        </div>

        <div className="mx-auto mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {perks.map((perk) => (
            <div
              key={perk.title}
              className="group rounded-2xl border border-background/10 bg-background/[0.03] p-7 transition-all duration-200 hover:border-background/25 hover:bg-background/[0.06]"
              data-testid={`card-perk-${perk.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`}
            >
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 ring-1 ring-background/10">
                <perk.icon className="h-5 w-5 text-blue-300" />
              </div>
              <h3 className="mb-2 text-lg font-semibold leading-snug">
                {perk.title}
              </h3>
              <p className="text-sm leading-relaxed text-background/60">
                {perk.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-16 max-w-2xl">
          <div className="relative overflow-hidden rounded-3xl border border-background/15 bg-gradient-to-b from-background/[0.08] to-background/[0.02] p-8 text-center md:p-12">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/60 to-transparent" />

            <p className="text-sm font-medium uppercase tracking-[0.2em] text-background/50">
              One-time Membership
            </p>

            <div
              className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-blue-300"
              data-testid="badge-urgency"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-400" />
              </span>
              Only valid for the next 20 seats
            </div>

            <div className="mt-6 flex items-end justify-center gap-3">
              <span
                className="mb-2 text-2xl font-medium text-background/40 line-through"
                data-testid="text-membership-original-price"
              >
                ₹25,000
              </span>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-medium text-background/60">₹</span>
                <span
                  className="text-6xl font-bold tracking-tight md:text-7xl"
                  data-testid="text-membership-price"
                >
                  20,000
                </span>
                <span className="mb-2 text-base text-background/50">/ one-time</span>
              </div>
            </div>

            <div className="mx-auto mt-8 max-w-sm space-y-3 text-left">
              {[
                "Verified access to ~400 investors across 350+ funds",
                "Private WhatsApp circle — ask anything, get real help",
                "Member-only events, dinners & founder showcases",
              ].map((line) => (
                <div key={line} className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20">
                    <Check className="h-3 w-3 text-blue-300" />
                  </div>
                  <span className="text-sm text-background/80">{line}</span>
                </div>
              ))}
            </div>

            <div className="mt-9 flex flex-col items-center gap-4">
              <Button
                asChild
                size="lg"
                className="w-full bg-background text-foreground hover:bg-background/90 sm:w-auto"
                data-testid="button-claim-membership"
              >
                <Link href="/checkout">Apply for Membership</Link>
              </Button>
              <p className="text-xs text-background/50">
                Every applicant is reviewed — we look for active investors who add
                real value to the community. Payment is collected in advance to
                hold your seat and refunded in full if you're not selected.{" "}
                <Link
                  href="/membership-terms"
                  className="underline underline-offset-2 hover:text-background/80"
                  data-testid="link-membership-terms"
                >
                  Read the Terms &amp; Conditions
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

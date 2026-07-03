import { Check, X, BadgeCheck } from "lucide-react";

const eligible = [
  "Venture Capital investor",
  "Private Equity investor",
  "Family offices & institutional LPs",
  "Growth & buyout fund principals",
];

const notEligible = [
  "Investment bankers",
  "Consultants & advisors",
  "Startup incubators",
  "Accelerators",
  "Syndicates",
  "Service providers & vendors",
];

export default function Eligibility() {
  return (
    <section className="border-t border-border/40" data-testid="section-eligibility">
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground">
              Who's eligible
            </p>
            <h3
              className="mt-3 text-3xl font-bold tracking-tight text-foreground md:text-4xl"
              data-testid="text-eligibility-title"
            >
              Investors only.
            </h3>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
              Hand-verified VC &amp; PE investors across every class, from 350+
              funds.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {/* Eligible */}
            <div
              className="rounded-2xl border border-blue-600/15 bg-blue-600/[0.04] p-7"
              data-testid="card-eligible"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600/12">
                  <BadgeCheck className="h-5 w-5 text-blue-600" />
                </span>
                <h4 className="text-lg font-semibold text-foreground">
                  You're a fit if you are
                </h4>
              </div>
              <ul className="mt-6 space-y-3.5">
                {eligible.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-foreground/90"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600/15">
                      <Check className="h-3 w-3 text-blue-600" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Not eligible */}
            <div
              className="rounded-2xl border border-border/60 bg-card/40 p-7"
              data-testid="card-not-eligible"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-muted">
                  <X className="h-5 w-5 text-muted-foreground" />
                </span>
                <h4 className="text-lg font-semibold text-foreground">
                  Not a fit
                </h4>
              </div>
              <ul className="mt-6 space-y-3.5">
                {notEligible.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-muted-foreground"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted">
                      <X className="h-3 w-3 text-muted-foreground" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Every applicant is hand-verified. If you don't deploy capital as an
            investor, Oceans isn't the right room for you.
          </p>
        </div>
      </div>
    </section>
  );
}

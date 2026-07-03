const stats = [
  { value: "~400", label: "Hand-verified members" },
  { value: "350+", label: "Funds represented" },
  { value: "Invite-only", label: "How you get in" },
  { value: "One-time", label: "Single fee for access" },
];

export default function WhatIsOceans() {
  return (
    <section
      id="what-is-oceans"
      className="scroll-mt-24 border-t border-border/40 bg-background"
      data-testid="section-what-is-oceans"
    >
      <div className="mx-auto max-w-5xl px-6 py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground">
            What is Oceans
          </p>
          <h2
            className="text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-5xl md:text-7xl"
            data-testid="text-what-is-oceans-title"
          >
            India's{" "}
            <span className="text-muted-foreground/50 line-through decoration-foreground/40 decoration-[6px]">
              largest
            </span>
            <br className="hidden sm:block" /> most curated investor community.
          </h2>
        </div>

        <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border/50 bg-border/40 md:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="bg-background px-6 py-8 text-center"
              data-testid={`stat-${s.label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`}
            >
              <div className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                {s.value}
              </div>
              <div className="mt-2 text-sm text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function CoFounders() {
  return (
    <section
      className="border-t border-border/40 bg-background"
      data-testid="section-co-founders"
    >
      <div className="mx-auto max-w-3xl px-6 pt-20 pb-12 text-center md:pt-28 md:pb-16">
        <p className="mb-4 text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground">
          The people behind Oceans
        </p>
        <h2
          className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl"
          data-testid="text-co-founders-title"
        >
          Meet our co-founders.
        </h2>
      </div>
    </section>
  );
}

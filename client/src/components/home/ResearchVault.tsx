import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import iconLibrary from "@assets/generated_images/icon_library.png";
import iconAiSearch from "@assets/generated_images/icon_ai_search.png";
import iconIntelligence from "@assets/generated_images/icon_intelligence.png";

const capabilities = [
  {
    image: iconLibrary,
    title: "Curated report library",
    description: "Deep-dive reports on every sector shaping India — fintech, SaaS, consumer, climate, deeptech, and more.",
  },
  {
    image: iconAiSearch,
    title: "AI-powered search",
    description: "Ask a question in plain English. Our AI scans every report and surfaces the exact insights you need.",
  },
  {
    image: iconIntelligence,
    title: "Sector intelligence",
    description: "Go beyond headlines. Understand market sizing, competitive landscapes, and investment theses across India's fastest-moving sectors.",
  },
];

export default function ResearchVault() {
  return (
    <section className="border-t border-border/40" data-testid="section-research-vault">
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        <div className="grid items-center gap-16 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-primary/80" data-testid="text-research-label">
                Research
              </p>
              <h2
                className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl"
                data-testid="text-research-title"
              >
                Your unfair <br className="hidden sm:block" />
                advantage on <br className="hidden sm:block" />
                Indian markets.
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground" data-testid="text-research-description">
                We believe the best investment decisions are backed by the best research. Oceans gives you access to a living library of sector intelligence — built by the community, for the community.
              </p>
              <div className="mt-8">
                <Link href="/reports">
                  <Button size="lg" className="group gap-2" data-testid="button-explore-research">
                    Explore the library
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="flex flex-col gap-8">
              {capabilities.map((cap) => (
                <div
                  key={cap.title}
                  className="group flex gap-5"
                  data-testid={`capability-${cap.title.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-background border border-border/40 transition-colors group-hover:border-primary/20">
                    <img src={cap.image} alt={cap.title} className="h-9 w-9 object-contain" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-foreground md:text-lg">{cap.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground md:text-base">{cap.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
      </div>
    </section>
  );
}

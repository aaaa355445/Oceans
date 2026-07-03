import { LOGOS } from "@/lib/constants";
import logos from "@/lib/logoMap";
import { useState, useMemo } from "react";

const LOGO_OVERRIDES: Record<string, { maxH?: string; maxW?: string; className?: string; bgColor?: string; padding?: string; invert?: boolean }> = {
  "blume.png": { maxH: "max-h-[72px]", maxW: "max-w-[240px]", bgColor: "#15305B", padding: "p-4", className: "rounded-xl" },
  "westbridge.png": { maxH: "max-h-[72px]", maxW: "max-w-[240px]" },
  "together.png": { maxH: "max-h-[48px]", maxW: "max-w-[170px]" },
  "sofina.png": { maxH: "max-h-[46px]", maxW: "max-w-[180px]", bgColor: "#0B3060", padding: "p-2", className: "rounded-lg" },
  "steadview.png": { maxH: "max-h-[46px]", maxW: "max-w-[200px]", bgColor: "#6DA0D9", padding: "p-2", className: "rounded-lg" },
  "3one4.png": { maxH: "max-h-[56px]", maxW: "max-w-[200px]", bgColor: "#000000", padding: "p-3", className: "rounded-lg" },
};

function LogoItem({ name, file }: { name: string; file: string }) {
  const [failed, setFailed] = useState(false);
  const url = logos[file];
  const override = LOGO_OVERRIDES[file];

  return (
    <div
      className="flex h-24 shrink-0 items-center justify-center rounded-md px-6"
      data-testid={`logo-${name.toLowerCase().replace(/\s+/g, "-")}`}
      title={name}
    >
      {url && !failed ? (
        <img
          src={url}
          alt={name}
          className={`${override?.maxH || "max-h-16"} ${override?.maxW || "max-w-[160px]"} object-contain ${override?.padding || ""} ${override?.className || ""}`}
          style={override?.bgColor ? { backgroundColor: override.bgColor } : undefined}
          onError={() => setFailed(true)}
          loading="lazy"
        />
      ) : (
        <span className="whitespace-nowrap text-sm font-medium text-muted-foreground">{name}</span>
      )}
    </div>
  );
}

function MarqueeRow({ items, reverse, speed }: { items: typeof LOGOS; reverse?: boolean; speed?: number }) {
  const duration = speed || 15;
  const direction = reverse ? "reverse" : "normal";

  return (
    <div className="relative flex overflow-hidden">
      <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-20 bg-gradient-to-r from-background to-transparent" />
      <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-20 bg-gradient-to-l from-background to-transparent" />
      <div
        className="flex w-max shrink-0 gap-8 pr-8 animate-marquee-half"
        style={{
          animationDuration: `${duration}s`,
          animationDirection: direction,
        }}
      >
        {items.map((logo) => (
          <LogoItem key={logo.name} name={logo.name} file={logo.file} />
        ))}
        {items.map((logo) => (
          <LogoItem
            key={`dup-${logo.name}`}
            name={logo.name}
            file={logo.file}
          />
        ))}
      </div>
    </div>
  );
}

export default function LogoWall() {
  const rows = useMemo(() => {
    const mid = Math.ceil(LOGOS.length / 2);
    return [LOGOS.slice(0, mid), LOGOS.slice(mid)];
  }, []);

  return (
    <section className="border-t border-border/40" data-testid="section-logos">
      <div className="mx-auto max-w-7xl px-6 py-14 md:py-20">
        <h2
          className="mb-10 text-center text-sm font-semibold uppercase tracking-widest text-muted-foreground"
          data-testid="text-logos-title"
        >
          All the best investors at one place
        </h2>

        <div className="space-y-4">
          <MarqueeRow items={rows[0]} speed={24} />
          <MarqueeRow items={rows[1]} reverse speed={28} />
        </div>
      </div>
    </section>
  );
}

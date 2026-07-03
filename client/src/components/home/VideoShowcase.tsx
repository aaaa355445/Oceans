import megacity from "@assets/generated_videos/future_india_megacity.mp4";
import spaceport from "@assets/generated_videos/future_spaceport_launch.mp4";
import robotics from "@assets/generated_videos/future_robotics_lab.mp4";
import cleanEnergy from "@assets/generated_videos/future_clean_energy.mp4";
import rockets from "@assets/generated_videos/sector_rockets.mp4";
import brain from "@assets/generated_videos/sector_brain.mp4";
import selfdriving from "@assets/generated_videos/sector_selfdriving.mp4";
import humanoids from "@assets/generated_videos/sector_humanoids.mp4";

const clips = [
  { src: megacity, label: "Cities of tomorrow", tag: "Urban Futures", span: "lg:col-span-2 lg:row-span-2" },
  { src: spaceport, label: "Space & frontier tech", tag: "Spacetech", span: "" },
  { src: robotics, label: "Robotics & AI", tag: "Deeptech", span: "" },
  { src: cleanEnergy, label: "Clean energy at scale", tag: "Climate", span: "lg:col-span-2" },
  { src: brain, label: "Neurotech & the mind", tag: "Biotech", span: "" },
  { src: selfdriving, label: "Autonomous mobility", tag: "Mobility", span: "" },
  { src: humanoids, label: "Humanoids", tag: "Frontier", span: "" },
  { src: rockets, label: "Launch economy", tag: "Spacetech", span: "" },
];

export default function VideoShowcase() {
  return (
    <section
      className="relative overflow-hidden border-t border-border/40 bg-foreground text-background"
      data-testid="section-video-showcase"
    >
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-full max-w-4xl -translate-x-1/2 bg-gradient-to-r from-transparent via-blue-400/40 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-6 py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.25em] text-background/50">
            The decade that rewrites everything
          </p>
          <h2
            className="text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl"
            data-testid="text-showcase-title"
          >
            So much is happening.
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              We decode it together.
            </span>
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-background/70">
            From space and robotics to clean energy and the cities of tomorrow —
            these are the frontiers our members are funding, building, and
            arguing about every single day.
          </p>
        </div>

        <div className="mt-16 grid auto-rows-[180px] grid-cols-2 gap-3 md:auto-rows-[220px] lg:grid-cols-4">
          {clips.map((clip, i) => (
            <div
              key={i}
              className={`group relative overflow-hidden rounded-2xl border border-background/10 ${clip.span}`}
              data-testid={`video-clip-${i}`}
            >
              <video
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              >
                <source src={clip.src} type="video/mp4" />
              </video>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <span className="inline-block rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white/80 backdrop-blur-sm">
                  {clip.tag}
                </span>
                <p className="mt-2 text-sm font-semibold text-white">
                  {clip.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

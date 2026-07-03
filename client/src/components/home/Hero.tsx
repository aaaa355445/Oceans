import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import heroSectors from "@assets/generated_videos/hero_sectors_combined.mp4";
import rocketsVideo from "@assets/generated_videos/sector_rockets.mp4";
import oceanHero from "@assets/generated_images/ocean_hero.png";

const HERO_VIDEOS = [heroSectors, rocketsVideo];

export default function Hero() {
  const [phase, setPhase] = useState(0);
  const [vidIdx, setVidIdx] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPhase(5);
      return;
    }
    const timers = [
      setTimeout(() => setPhase(1), 150),
      setTimeout(() => setPhase(2), 600),
      setTimeout(() => setPhase(3), 1100),
      setTimeout(() => setPhase(4), 1600),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const show = (n: number) => (phase >= n ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4");

  return (
    <section
      className="relative flex min-h-[92vh] items-center overflow-hidden bg-[#07060f]"
      data-testid="section-hero"
    >
      <div className="absolute inset-0">
        <video
          key={vidIdx}
          autoPlay
          muted
          playsInline
          poster={oceanHero}
          onEnded={() => setVidIdx((i) => (i + 1) % HERO_VIDEOS.length)}
          className="h-full w-full object-cover"
          data-testid="video-hero-background"
        >
          <source src={HERO_VIDEOS[vidIdx]} type="video/mp4" />
        </video>
      </div>

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(7,6,15,0.66) 0%, rgba(10,12,38,0.30) 40%, rgba(7,6,15,0.74) 80%, rgba(7,6,15,0.95) 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 50% 46%, rgba(7,6,15,0.6) 0%, rgba(7,6,15,0.2) 50%, transparent 76%)",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-3xl px-6 py-24 text-center">
        <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
          <span
            className={`block text-[#F5F1E8] drop-shadow-[0_2px_24px_rgba(0,0,0,0.5)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${show(1)}`}
            data-testid="text-hero-headline"
          >
            The world is changing fast.
          </span>
          <span
            className={`mt-1 block text-[#A6A8F8] drop-shadow-[0_2px_24px_rgba(0,0,0,0.5)] transition-all delay-100 duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${show(2)}`}
          >
            At Oceans, we connect you with people as curious as you in decoding it.
          </span>
        </h1>

        <div
          className={`mt-10 flex flex-col items-center gap-3 transition-all delay-100 duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:flex-row sm:justify-center ${show(3)}`}
        >
          <Link href="/checkout">
            <Button
              size="lg"
              className="bg-[#4F46E5] text-white hover:bg-[#4338CA]"
              data-testid="button-apply-membership-hero"
            >
              Apply for Membership
            </Button>
          </Link>
          <a href="#what-is-oceans">
            <Button
              variant="outline"
              size="lg"
              className="border-white/30 bg-white/5 text-[#F5F1E8] backdrop-blur-sm hover:bg-white/10 hover:text-white"
              data-testid="button-what-is-oceans"
            >
              What is Oceans?
            </Button>
          </a>
        </div>

        <p
          className={`mt-8 text-sm tracking-wide text-[#F5F1E8]/55 drop-shadow-[0_1px_12px_rgba(0,0,0,0.5)] transition-all duration-700 ${show(4)}`}
          data-testid="text-hero-tagline"
        >
          Curated WhatsApp network &bull; Deep sector discussions &bull; Member-only events
        </p>
      </div>
    </section>
  );
}

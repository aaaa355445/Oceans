import { useRef, useState } from "react";
import { Play } from "lucide-react";
import oceanPoster from "@assets/generated_images/ocean_hero.png";
import oceansVideoSrc from "@assets/generated_videos/oceans_brand_film.mp4";

export default function OceansVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  const handlePlay = () => {
    setPlaying(true);
    requestAnimationFrame(() => {
      videoRef.current?.play().catch(() => setPlaying(false));
    });
  };

  return (
    <section
      className="relative h-screen min-h-[600px] w-full overflow-hidden bg-foreground"
      data-testid="section-oceans-video"
    >
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        poster={oceanPoster}
        controls={playing}
        playsInline
        preload="none"
        data-testid="video-oceans"
      >
        <source src={oceansVideoSrc} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {!playing && (
        <>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-black/60" />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
            <p className="mb-4 text-xs font-medium uppercase tracking-[0.25em] text-white/60">
              In their words
            </p>
            <h2
              className="max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl"
              data-testid="text-oceans-video-title"
            >
              What Oceans really means.
            </h2>
            <p className="mt-5 max-w-xl text-lg text-white/70">
              A short story on why we built India's most curated investor community —
              and what it feels like to be in the room.
            </p>
            <button
              onClick={handlePlay}
              className="mt-10 flex h-20 w-20 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/30 backdrop-blur transition-all duration-200 hover:scale-105 hover:bg-white/20"
              data-testid="button-play-oceans-video"
              aria-label="Play video"
            >
              <Play className="ml-1 h-8 w-8 fill-white text-white" />
            </button>
          </div>
        </>
      )}
    </section>
  );
}

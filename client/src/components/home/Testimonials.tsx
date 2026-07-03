import t1 from "@assets/generated_images/testimonial_1.png";
import t2 from "@assets/generated_images/testimonial_2.png";
import t3 from "@assets/generated_images/testimonial_3.png";
import t4 from "@assets/generated_images/testimonial_4.png";
import t5 from "@assets/generated_images/testimonial_5.png";
import t6 from "@assets/generated_images/testimonial_6.png";
import t7 from "@assets/generated_images/testimonial_7.png";
import t8 from "@assets/generated_images/testimonial_8.png";
import t9 from "@assets/generated_images/testimonial_9.png";
import t10 from "@assets/generated_images/testimonial_10.png";

const TESTIMONIALS = [
  {
    quote: "Oceans is the one WhatsApp group I actually read every single message in. The quality of discussion on sector trends is unmatched anywhere else in the Indian ecosystem.",
    name: "Vikram Rao",
    title: "Principal",
    firm: "Nexus Venture Partners",
    photo: t1,
  },
  {
    quote: "I've sourced two of my best co-investments this year through conversations that started on Oceans. The community has a genuine pay-it-forward culture that's rare in this industry.",
    name: "Priya Sharma",
    title: "Vice President",
    firm: "Matrix Partners India",
    photo: t2,
  },
  {
    quote: "The signal-to-noise ratio is unmatched. A single thread can save you weeks of diligence — the candor and quality of the people here is genuinely rare.",
    name: "Rajesh Mehta",
    title: "Managing Director",
    firm: "Kedaara Capital",
    photo: t3,
  },
  {
    quote: "What sets Oceans apart is the curation. Every person I've interacted with brings a genuinely differentiated perspective. No noise, no posturing — just high-signal conversations.",
    name: "Ananya Desai",
    title: "Partner",
    firm: "Lightspeed India",
    photo: t4,
  },
  {
    quote: "As a younger investor, Oceans gave me access to a network that would have taken a decade to build organically. The candid deal discussions have sharpened my judgment significantly.",
    name: "Arjun Nair",
    title: "Associate",
    firm: "Peak XV Partners",
    photo: t5,
  },
  {
    quote: "I've been in this industry for twenty years. Oceans is the first community I've seen that genuinely replicates the quality of a top-tier LP advisory dinner — but available every day.",
    name: "Sunil Kapoor",
    title: "Senior Partner",
    firm: "ChrysCapital",
    photo: t6,
  },
  {
    quote: "The sector-specific discussions on clean tech and healthcare have directly influenced three investment decisions our fund made this quarter. That kind of real-time intel is invaluable.",
    name: "Meera Joshi",
    title: "Investment Director",
    firm: "Elevation Capital",
    photo: t7,
  },
  {
    quote: "Oceans feels like the back-channel conversations at a Davos dinner, except it happens on WhatsApp and everyone actually responds. The intimacy of the group is its superpower.",
    name: "Karthik Reddy",
    title: "General Partner",
    firm: "Blume Ventures",
    photo: t8,
  },
  {
    quote: "I joined Oceans skeptical about yet another investor community. Within a month, I'd connected with three portfolio-relevant operators I'd been trying to reach for ages. The curation is real.",
    name: "Deepa Krishnan",
    title: "Partner",
    firm: "Chiratae Ventures",
    photo: t9,
  },
  {
    quote: "The speed of information flow in Oceans is remarkable. When a major funding round breaks, the community is discussing implications before the press release even goes out.",
    name: "Rohan Malhotra",
    title: "Principal",
    firm: "General Atlantic",
    photo: t10,
  },
];

type Testimonial = typeof TESTIMONIALS[number];

function TestimonialCard({ t, index }: { t: Testimonial; index: number }) {
  return (
    <div
      className="group relative flex flex-col justify-between rounded-2xl border border-border/30 bg-card/50 p-6 transition-all duration-300 hover:border-border hover:bg-card/80 hover:shadow-md"
      data-testid={`card-testimonial-${index}`}
    >
      <p className="text-[15px] leading-relaxed text-foreground">
        "{t.quote}"
      </p>
      <div className="mt-5 flex items-center gap-3 border-t border-border/20 pt-4">
        <img
          src={t.photo}
          alt={t.name}
          className="h-10 w-10 rounded-full object-cover ring-2 ring-border/20"
        />
        <div>
          <p className="text-sm font-semibold text-foreground">{t.name}</p>
          <p className="text-xs text-muted-foreground">
            {t.title}, {t.firm}
          </p>
        </div>
      </div>
    </div>
  );
}

function MarqueeRow({ items, reverse, speed }: { items: Testimonial[]; reverse?: boolean; speed: number }) {
  const direction = reverse ? "reverse" : "normal";

  return (
    <div className="relative flex overflow-hidden">
      <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-24 bg-gradient-to-r from-background to-transparent" />
      <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-24 bg-gradient-to-l from-background to-transparent" />
      <div
        className="flex shrink-0 items-stretch gap-5 animate-marquee"
        style={{ animationDuration: `${speed}s`, animationDirection: direction }}
      >
        {items.map((t, i) => (
          <div key={`a-${i}`} className="w-[360px] shrink-0 sm:w-[400px]">
            <TestimonialCard t={t} index={TESTIMONIALS.indexOf(t)} />
          </div>
        ))}
      </div>
      <div
        className="flex shrink-0 items-stretch gap-5 animate-marquee"
        style={{ animationDuration: `${speed}s`, animationDirection: direction }}
        aria-hidden="true"
      >
        {items.map((t, i) => (
          <div key={`b-${i}`} className="w-[360px] shrink-0 sm:w-[400px]">
            <TestimonialCard t={t} index={TESTIMONIALS.indexOf(t)} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Testimonials() {
  const row1 = TESTIMONIALS.slice(0, 5);
  const row2 = TESTIMONIALS.slice(5);

  return (
    <section className="border-t border-border/40" data-testid="section-testimonials">
      <div className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <p className="text-center text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            What members say
          </p>
          <h2
            className="mt-4 text-center text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
            data-testid="text-testimonials-title"
          >
            Don't take our word for it.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-center text-base text-muted-foreground">
            Hear from investors across India's top funds who are part of the Oceans community.
          </p>
        </div>

        <div className="mt-14 space-y-5">
          <MarqueeRow items={row1} speed={55} />
          <MarqueeRow items={row2} reverse speed={60} />
        </div>
      </div>
    </section>
  );
}

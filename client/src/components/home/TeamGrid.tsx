import { Link } from "wouter";
import { TEAM_MEMBERS } from "@/lib/constants";
import { SiLinkedin } from "react-icons/si";
import ayushPhoto from "@assets/image_1772787470227.png";
import arunPhoto from "@assets/image_1772787504429.png";

const photoMap: Record<string, string> = {
  "image_1772787470227.png": ayushPhoto,
  "image_1772787504429.png": arunPhoto,
};

export default function TeamGrid() {
  return (
    <section className="border-t border-border/40" data-testid="section-team">
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        <p className="text-center text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          The people
        </p>
        <h2
          className="mt-4 text-center text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
          data-testid="text-team-title"
        >
          Meet the whole team.
        </h2>

        <div className="mx-auto mt-16 flex max-w-3xl flex-col items-center justify-center gap-14 sm:flex-row sm:gap-28">
          {TEAM_MEMBERS.map((member) => (
            <Link key={member.name} href={`/people/${member.slug}`}>
              <div
                className="group flex cursor-pointer flex-col items-center text-center"
                data-testid={`card-team-${member.initials.toLowerCase()}`}
              >
                <div className="relative mb-6 h-48 w-48 overflow-hidden rounded-2xl">
                  {member.photo && photoMap[member.photo] ? (
                    <img
                      src={photoMap[member.photo]}
                      alt={member.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-primary/10">
                      <span className="text-2xl font-bold text-primary">{member.initials}</span>
                    </div>
                  )}
                </div>
                <h3 className="text-xl font-bold tracking-tight text-foreground group-hover:underline underline-offset-4">
                  {member.name}
                </h3>
                <p className="mt-1 text-sm font-medium text-muted-foreground">
                  {member.role}
                </p>
                {member.subtitle && (
                  <p className="mt-0.5 text-xs text-muted-foreground/70">
                    {member.subtitle}
                  </p>
                )}
                <span
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.open(member.linkedin, "_blank");
                  }}
                  className="mt-4 flex items-center justify-center text-muted-foreground transition-colors hover:text-primary"
                  data-testid={`button-linkedin-${member.initials.toLowerCase()}`}
                >
                  <SiLinkedin className="h-5 w-5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

import { useRoute, Link } from "wouter";
import { TEAM_MEMBERS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MapPin } from "lucide-react";
import { SiLinkedin } from "react-icons/si";
import ayushPhoto from "@assets/image_1772787470227.png";
import manasPhoto from "@assets/image_1772787478012.png";
import arunPhoto from "@assets/image_1772787504429.png";
import sidharthPhoto from "@assets/image_1772787610697.png";

const photoMap: Record<string, string> = {
  "image_1772787470227.png": ayushPhoto,
  "image_1772787478012.png": manasPhoto,
  "image_1772787504429.png": arunPhoto,
  "image_1772787610697.png": sidharthPhoto,
};

export default function TeamMember() {
  const [, params] = useRoute("/people/:slug");
  const slug = params?.slug;
  const member = TEAM_MEMBERS.find((m) => m.slug === slug);

  if (!member) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-24 text-center" data-testid="page-team-member-not-found">
        <p className="text-lg text-muted-foreground">Person not found.</p>
        <Link href="/">
          <Button variant="outline" className="mt-6">Back to home</Button>
        </Link>
      </main>
    );
  }

  const photo = member.photo ? photoMap[member.photo] : null;
  const otherMembers = TEAM_MEMBERS.filter((m) => m.slug !== slug);

  return (
    <main className="min-h-screen" data-testid={`page-team-${member.slug}`}>
      <div className="mx-auto max-w-3xl px-6 pt-12 pb-24">
        <Link href="/">
          <button className="mb-10 flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground" data-testid="button-back-home">
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        </Link>

        <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-center">
          {photo && (
            <div className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl sm:h-36 sm:w-36">
              <img
                src={photo}
                alt={member.name}
                className="h-full w-full object-cover"
                data-testid="img-team-member-photo"
              />
            </div>
          )}
          <div>
            <h1
              className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
              data-testid="text-team-member-name"
            >
              {member.name}
            </h1>
            <p className="mt-1 text-base text-muted-foreground" data-testid="text-team-member-role">
              {member.role}, Oceans
            </p>
            {member.subtitle && (
              <p className="mt-0.5 text-sm text-muted-foreground/70">
                {member.subtitle}
              </p>
            )}
            <div className="mt-3 flex items-center gap-4">
              {member.location && (
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  {member.location}
                </span>
              )}
              <a
                href={member.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                data-testid="link-team-member-linkedin"
              >
                <SiLinkedin className="h-3.5 w-3.5" />
                LinkedIn
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-border/40 pt-10">
          <p className="text-lg leading-relaxed text-foreground" data-testid="text-team-member-bio">
            {member.bio}
          </p>
        </div>

        {member.story && member.story.length > 0 && (
          <div className="mt-10 space-y-6" data-testid="section-team-member-story">
            {member.story.map((paragraph, i) => (
              <p key={i} className="text-base leading-relaxed text-muted-foreground">
                {paragraph}
              </p>
            ))}
          </div>
        )}

        {otherMembers.length > 0 && (
          <div className="mt-20 border-t border-border/40 pt-10">
            <h2 className="mb-6 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Other team members
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {otherMembers.map((m) => {
                const mPhoto = m.photo ? photoMap[m.photo] : null;
                return (
                  <Link key={m.slug} href={`/people/${m.slug}`}>
                    <div
                      className="group flex items-center gap-4 rounded-lg border border-border/50 p-4 transition-colors hover:border-border cursor-pointer"
                      data-testid={`link-team-${m.slug}`}
                    >
                      {mPhoto && (
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                          <img src={mPhoto} alt={m.name} className="h-full w-full object-cover" />
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold text-foreground">{m.name}</p>
                        <p className="text-xs text-muted-foreground">{m.role}</p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

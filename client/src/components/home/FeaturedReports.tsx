import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";
import type { Report } from "@shared/schema";

function ReportThumbnail({ report }: { report: Report }) {
  const colors = [
    "from-blue-600 to-indigo-700",
    "from-emerald-600 to-teal-700",
    "from-violet-600 to-purple-700",
  ];
  const colorIndex = report.title.length % colors.length;

  if (report.imageUrl) {
    return (
      <div className="relative aspect-[3/4] w-full bg-white rounded-t-md overflow-hidden">
        <img
          src={report.imageUrl}
          alt={report.title}
          className="h-full w-full rounded-t-md object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex aspect-[3/4] w-full items-center justify-center rounded-t-md bg-gradient-to-br ${colors[colorIndex]} p-6`}
    >
      <span className="text-center text-sm font-semibold leading-tight text-white/90">
        {report.title}
      </span>
    </div>
  );
}

export default function FeaturedReports() {
  const { data: reports, isLoading } = useQuery<Report[]>({
    queryKey: ["/api/reports"],
  });

  const featured = reports?.slice(0, 3) || [];

  return (
    <section className="border-t border-border/40" data-testid="section-featured-reports">
      <div className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        <h2
          className="mb-12 text-center text-3xl font-semibold tracking-tight text-foreground md:text-4xl"
          data-testid="text-featured-reports-title"
        >
          Featured Reports
        </h2>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="border-border/50">
                <Skeleton className="aspect-[3/4] w-full rounded-t-md" />
                <div className="p-5">
                  <Skeleton className="mb-3 h-5 w-3/4" />
                  <Skeleton className="mb-4 h-4 w-1/2" />
                  <div className="flex gap-2">
                    <Skeleton className="h-5 w-16" />
                    <Skeleton className="h-5 w-12" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {featured.map((report) => (
              <a
                key={report.id}
                href={report.sourceUrl || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
                data-testid={`link-featured-report-${report.id}`}
              >
                <Card
                  className="group hover-elevate cursor-pointer border-border/50 transition-all duration-200 h-full"
                  data-testid={`card-featured-report-${report.id}`}
                >
                  <ReportThumbnail report={report} />
                  <div className="p-5">
                    <h3 className="mb-1.5 line-clamp-2 text-base font-semibold text-foreground">
                      {report.title}
                    </h3>
                    <p className="mb-3 text-sm text-muted-foreground">
                      By {report.author}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {report.sector}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {report.year}
                      </Badge>
                    </div>
                  </div>
                </Card>
              </a>
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link href="/reports">
            <Button variant="outline" size="lg" data-testid="button-show-all-reports">
              Show All Reports
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

import { Badge } from "@/components/ui/badge";
import type { Report } from "@shared/schema";

interface ReportCardProps {
  report: Report;
  onClick: () => void;
}

export default function ReportCard({ report, onClick }: ReportCardProps) {
  return (
    <div
      className="group flex cursor-pointer flex-col rounded-md border border-border/50 bg-card transition-colors hover:border-border"
      onClick={onClick}
      data-testid={`card-report-${report.id}`}
    >
      {report.imageUrl ? (
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-md bg-white">
          <img
            src={report.imageUrl}
            alt={report.title}
            className="h-full w-full rounded-t-md object-contain"
          />
        </div>
      ) : (
        <div className="flex aspect-[3/4] w-full items-center justify-center rounded-t-md bg-muted/50 p-4">
          <span className="text-center text-xs font-medium leading-tight text-muted-foreground line-clamp-2">
            {report.title}
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-3">
        <h3
          className="mb-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-foreground"
          data-testid={`text-report-title-${report.id}`}
        >
          {report.title}
        </h3>
        <p className="mb-2 text-xs text-muted-foreground truncate" data-testid={`text-report-author-${report.id}`}>
          {report.author}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary" className="text-xs px-1.5 py-0">
            {report.sector}
          </Badge>
          {report.subSector && (
            <Badge variant="secondary" className="text-xs px-1.5 py-0">
              {report.subSector}
            </Badge>
          )}
          <span className="text-xs text-muted-foreground">{report.year}</span>
        </div>
      </div>
    </div>
  );
}

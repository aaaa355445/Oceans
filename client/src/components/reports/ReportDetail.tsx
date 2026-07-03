import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Copy, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Report } from "@shared/schema";

interface ReportDetailProps {
  report: Report | null;
  open: boolean;
  onClose: () => void;
}

const gradients = [
  "from-blue-600 to-indigo-700",
  "from-emerald-600 to-teal-700",
  "from-violet-600 to-purple-700",
  "from-sky-600 to-blue-700",
  "from-rose-600 to-pink-700",
  "from-cyan-600 to-sky-700",
];

export default function ReportDetail({ report, open, onClose }: ReportDetailProps) {
  const { toast } = useToast();

  if (!report) return null;

  const colorIndex = report.title.length % gradients.length;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.origin + `/reports?id=${report.id}`);
    toast({ title: "Link copied to clipboard" });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto" data-testid="dialog-report-detail">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold leading-snug" data-testid="text-detail-title">
            {report.title}
          </DialogTitle>
        </DialogHeader>

        {report.imageUrl ? (
          <div className="relative aspect-[16/9] w-full rounded-md bg-muted/30">
            <img
              src={report.imageUrl}
              alt={report.title}
              className="h-full w-full rounded-md object-contain"
            />
          </div>
        ) : (
          <div
            className={`flex aspect-[16/9] w-full items-center justify-center rounded-md bg-gradient-to-br ${gradients[colorIndex]} p-8`}
          >
            <span className="text-center text-lg font-semibold text-white/90">
              {report.title}
            </span>
          </div>
        )}

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground" data-testid="text-detail-author">
            By {report.author}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{report.sector}</Badge>
            {report.subSector && (
              <Badge variant="secondary">{report.subSector}</Badge>
            )}
            <Badge variant="secondary">{report.year}</Badge>
            <Badge variant="secondary">{report.reportType}</Badge>
          </div>

          {report.description && (
            <p className="text-sm leading-relaxed text-foreground" data-testid="text-detail-description">
              {report.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {report.sourceUrl && (
              <a href={report.sourceUrl} target="_blank" rel="noopener noreferrer">
                <Button data-testid="button-open-report">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Open Report
                </Button>
              </a>
            )}
            <Button variant="outline" onClick={handleCopyLink} data-testid="button-copy-link">
              <Copy className="mr-2 h-4 w-4" />
              Copy Link
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

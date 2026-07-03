import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, X } from "lucide-react";
import FilterSidebar from "@/components/reports/FilterSidebar";
import ReportCard from "@/components/reports/ReportCard";
import ReportDetail from "@/components/reports/ReportDetail";
import UploadReportModal from "@/components/reports/UploadReportModal";
import AiSearch from "@/components/AiSearch";
import type { Report } from "@shared/schema";

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9\s&]/g, "").trim();
}

function tokenize(s: string): string[] {
  return normalize(s).split(/\s+/).filter(Boolean);
}

function stem(word: string): string {
  return word
    .replace(/(ing|tion|ment|ness|able|ible|ies|ous|ive|ful|less|ence|ance|ity)$/i, "")
    .replace(/(s|es|ed)$/i, "");
}

function levenshtein(a: string, b: string): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      const cost = b[i - 1] === a[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[b.length][a.length];
}

const SYNONYMS: Record<string, string[]> = {
  ai: ["artificial intelligence", "machine learning", "ml", "deeptech", "deep tech", "llm", "gpt", "generative"],
  ml: ["machine learning", "ai", "artificial intelligence", "deeptech"],
  fintech: ["financial technology", "payments", "banking", "neobank", "lending", "upi"],
  saas: ["software as a service", "b2b", "enterprise software", "cloud"],
  ev: ["electric vehicle", "electric vehicles", "mobility", "automotive"],
  vc: ["venture capital", "venture"],
  pe: ["private equity"],
  d2c: ["direct to consumer", "consumer", "ecommerce", "e-commerce"],
  edtech: ["education technology", "education", "learning"],
  healthtech: ["health technology", "healthcare", "health"],
  agritech: ["agriculture technology", "agriculture", "farming"],
  climate: ["cleantech", "sustainability", "green", "carbon", "renewable"],
  crypto: ["blockchain", "web3", "defi", "cryptocurrency"],
  gaming: ["games", "esports"],
  logistics: ["supply chain", "warehousing", "delivery"],
  deeptech: ["deep tech", "ai", "ml", "robotics", "semiconductor"],
};

function expandQuery(query: string): string[] {
  const words = tokenize(query);
  const expanded = [...words];
  const fullQuery = words.join(" ");
  for (const [key, syns] of Object.entries(SYNONYMS)) {
    if (fullQuery === key || words.includes(key)) {
      for (const syn of syns) expanded.push(...tokenize(syn));
    }
  }
  return [...new Set(expanded)];
}

function scoreMatch(queryWords: string[], reportTokens: string[], reportStems: string[], reportRaw: string, sector: string, title: string): number {
  let score = 0;
  const sectorLower = normalize(sector);
  const titleLower = normalize(title);

  for (const qw of queryWords) {
    if (qw.length <= 2) {
      const wordBoundary = new RegExp(`\\b${qw}\\b`);
      if (wordBoundary.test(reportRaw)) {
        score += sectorLower.includes(qw) ? 10 : titleLower.includes(qw) ? 8 : 3;
      } else {
        return -1;
      }
      continue;
    }

    const qStem = stem(qw);
    let bestWordScore = 0;

    for (let i = 0; i < reportTokens.length; i++) {
      const tw = reportTokens[i];
      const tStem = reportStems[i];

      if (tw === qw) {
        bestWordScore = Math.max(bestWordScore, 10);
        break;
      }
      if (tw.startsWith(qw) || qw.startsWith(tw)) {
        bestWordScore = Math.max(bestWordScore, 7);
      }
      if (qStem === tStem) {
        bestWordScore = Math.max(bestWordScore, 6);
      }
      if (qStem.length > 3 && tStem.startsWith(qStem)) {
        bestWordScore = Math.max(bestWordScore, 5);
      }
      const maxLen = Math.max(qw.length, tw.length);
      const threshold = maxLen <= 5 ? 1 : 2;
      const dist = levenshtein(qw, tw);
      if (dist <= threshold) {
        bestWordScore = Math.max(bestWordScore, Math.max(1, 5 - dist));
      }
    }

    if (bestWordScore === 0) return -1;

    if (sectorLower.includes(qw)) bestWordScore += 5;
    if (titleLower.includes(qw)) bestWordScore += 3;

    score += bestWordScore;
  }

  return score;
}


export default function Reports() {
  const [search, setSearch] = useState("");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [filters, setFilters] = useState({
    sectors: [] as string[],
    subSectors: [] as string[],
    authors: [] as string[],
    years: [] as number[],
    reportTypes: [] as string[],
  });

  const { data: reports, isLoading } = useQuery<Report[]>({
    queryKey: ["/api/reports"],
  });

  const tokenizedReports = useMemo(() => {
    if (!reports) return [];
    return reports.map(r => {
      const text = `${r.title} ${r.sector} ${r.author} ${r.subSector || ""} ${r.description || ""}`;
      const tokens = tokenize(text);
      return {
        report: r,
        tokens,
        stemmed: tokens.map(stem),
        raw: normalize(text),
      };
    });
  }, [reports]);

  const filteredReports = useMemo(() => {
    if (!tokenizedReports.length) return [];

    let results = tokenizedReports;

    if (search) {
      const nq = normalize(search);
      if (nq) {
        const expandedWords = expandQuery(nq);
        const originalWords = tokenize(nq);

        const scored = results
          .map(({ report: r, tokens: tWords, stemmed: tStems, raw: nt }) => {
            let bestScore = scoreMatch(originalWords, tWords, tStems, nt, r.sector, r.title);

            if (expandedWords.length > originalWords.length) {
              const expandedScore = scoreMatch(expandedWords, tWords, tStems, nt, r.sector, r.title);
              if (expandedScore > bestScore) bestScore = expandedScore;
            }

            return { report: r, score: bestScore };
          })
          .filter(({ score }) => score > 0)
          .sort((a, b) => b.score - a.score);

        results = scored.map(({ report }) => ({ report, tokens: [], stemmed: [], raw: "" }));
      }
    }

    return results
      .filter(({ report: r }) => {
        if (filters.sectors.length > 0 && !filters.sectors.includes(r.sector)) return false;
        if (filters.subSectors.length > 0 && (!r.subSector || !filters.subSectors.includes(r.subSector))) return false;
        if (filters.authors.length > 0 && !filters.authors.includes(r.author)) return false;
        if (filters.years.length > 0 && !filters.years.includes(r.year)) return false;
        if (filters.reportTypes.length > 0 && !filters.reportTypes.includes(r.reportType)) return false;
        return true;
      })
      .map(({ report }) => report);
  }, [tokenizedReports, search, filters]);

  const resetFilters = () => {
    setFilters({ sectors: [], subSectors: [], authors: [], years: [], reportTypes: [] });
  };

  const handleAiSelectReport = (id: string) => {
    const report = reports?.find((r) => r.id === id);
    if (report) setSelectedReport(report);
  };

  return (
    <main className="min-h-screen" data-testid="page-reports">
      <div className="mx-auto max-w-7xl px-6 pt-12 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground" data-testid="text-reports-heading">
          Research Library
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sector intelligence from India's top VC & PE funds
        </p>

        <div className="mt-6">
          <AiSearch onSelectReport={handleAiSelectReport} />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 pb-16">
        <div className="flex flex-col gap-8 lg:flex-row">
          <FilterSidebar filters={filters} onFilterChange={setFilters} onReset={resetFilters} />

          <div className="flex-1">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search by sector, author, topic..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 pr-9 h-9 text-sm"
                  data-testid="input-search-reports"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    data-testid="button-clear-search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs text-muted-foreground" data-testid="text-report-count">
                  {filteredReports.length} report{filteredReports.length !== 1 ? "s" : ""}
                </span>
                <UploadReportModal />
              </div>
            </div>

            {isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="rounded-md border border-border/50">
                    <Skeleton className="aspect-[3/4] w-full rounded-t-md" />
                    <div className="p-3">
                      <Skeleton className="mb-2 h-4 w-3/4" />
                      <Skeleton className="mb-3 h-3 w-1/2" />
                      <div className="flex gap-2">
                        <Skeleton className="h-4 w-14" />
                        <Skeleton className="h-4 w-10" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredReports.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-16 text-center" data-testid="empty-state-reports">
                <p className="text-sm font-medium text-foreground">No reports match your criteria</p>
                <p className="text-xs text-muted-foreground">
                  Try adjusting your search or filters
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredReports.map((report) => (
                  <ReportCard
                    key={report.id}
                    report={report}
                    onClick={() => setSelectedReport(report)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ReportDetail
        report={selectedReport}
        open={!!selectedReport}
        onClose={() => setSelectedReport(null)}
      />
    </main>
  );
}

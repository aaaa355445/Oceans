import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Check, X, Pencil, Trash2, Plus, Loader2, LogOut, Link as LinkIcon, FileUp, Mail, ImagePlus, Upload, CheckCircle2, XCircle, Clock } from "lucide-react";

import { Progress } from "@/components/ui/progress";
import { SECTORS, SUB_SECTORS, YEARS, REPORT_TYPES } from "@/lib/constants";
import type { Report } from "@shared/schema";

function AdminLogin({ onLogin }: { onLogin: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("POST", "/api/admin/login", { email });
      const data = await res.json();
      onLogin(data.email);
    } catch {
      setError("This email is not authorized for admin access");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center" data-testid="admin-login">
      <div className="w-full max-w-sm space-y-6 px-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-foreground">Admin Access</h1>
          <p className="mt-2 text-sm text-muted-foreground">Enter your email to continue</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="pl-9"
              required
              data-testid="input-admin-email"
            />
          </div>
          {error && <p className="text-sm text-destructive" data-testid="text-login-error">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading} data-testid="button-admin-login">
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Sign In
          </Button>
        </form>
      </div>
    </div>
  );
}

function AddReportDialog() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [autofilling, setAutofilling] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    title: "", author: "", sector: "", subSector: "", year: new Date().getFullYear(),
    reportType: "Thesis", description: "", sourceUrl: "", imageUrl: "",
  });

  const updateField = (field: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/reports", {
        ...form, status: "approved", submittedBy: "Admin",
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports", "all"] });
      toast({ title: "Report added" });
      setOpen(false);
      setForm({ title: "", author: "", sector: "", subSector: "", year: new Date().getFullYear(), reportType: "Thesis", description: "", sourceUrl: "", imageUrl: "" });
    },
    onError: (err: Error) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const handleAutofill = async () => {
    if (!form.sourceUrl) return;
    setAutofilling(true);
    try {
      const res = await apiRequest("POST", "/api/autofill", { url: form.sourceUrl });
      const data = await res.json();
      setForm((prev) => ({
        ...prev,
        title: data.title || prev.title,
        author: data.author || prev.author,
        sector: data.sector || prev.sector,
        subSector: data.subSector || prev.subSector,
        year: (data.year && data.year > 0) ? data.year : prev.year,
        reportType: data.reportType || prev.reportType,
        imageUrl: data.imageUrl || prev.imageUrl,
        description: data.description || prev.description,
      }));
      const hasFields = !!(data.title || data.author || data.sector);
      if (!hasFields && !data.imageUrl) {
        toast({ title: "Auto-fill failed", description: "Could not extract any data from this URL. Try uploading the PDF directly.", variant: "destructive" });
      } else if (data.error) {
        toast({ title: "Partial auto-fill", description: data.error });
      } else {
        toast({ title: "Auto-fill complete", description: "All fields populated" });
      }
    } catch {
      toast({ title: "Auto-fill failed", variant: "destructive" });
    } finally {
      setAutofilling(false);
    }
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast({ title: "Only PDF files are allowed", variant: "destructive" });
      return;
    }

    setUploadingPdf(true);
    try {
      const formData = new FormData();
      formData.append("pdf", file);

      const res = await fetch("/api/reports/upload-pdf", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Upload failed");
      }

      const data = await res.json();
      setForm((prev) => ({
        ...prev,
        title: data.title || prev.title,
        author: data.author || prev.author,
        sector: data.sector || prev.sector,
        subSector: data.subSector || prev.subSector,
        year: (data.year && data.year > 0) ? data.year : prev.year,
        reportType: data.reportType || prev.reportType,
        imageUrl: data.imageUrl || prev.imageUrl,
        description: data.description || prev.description,
        sourceUrl: data.sourceUrl || prev.sourceUrl,
      }));
      toast({ title: "PDF uploaded", description: "Metadata and thumbnail generated using AI" });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploadingPdf(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-admin-add-report">
          <Plus className="mr-2 h-4 w-4" /> Add Report
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto" data-testid="dialog-admin-add-report">
        <DialogHeader><DialogTitle>Add Report</DialogTitle></DialogHeader>
        <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(); }} className="space-y-4">
          <div className="rounded-lg border border-dashed border-border/80 p-4">
            <p className="mb-3 text-sm font-medium text-foreground">Add source</p>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={form.sourceUrl} onChange={(e) => updateField("sourceUrl", e.target.value)} className="pl-9" placeholder="Paste URL..." data-testid="input-admin-source-url" />
              </div>
              <Button type="button" variant="outline" onClick={handleAutofill} disabled={autofilling || !form.sourceUrl} data-testid="button-admin-autofill">
                {autofilling ? <Loader2 className="h-4 w-4 animate-spin" /> : "Auto-fill"}
              </Button>
            </div>
            <div className="relative my-3 flex items-center">
              <div className="flex-1 border-t border-border/50" />
              <span className="px-3 text-xs text-muted-foreground">or</span>
              <div className="flex-1 border-t border-border/50" />
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handlePdfUpload}
                className="hidden"
                data-testid="input-admin-pdf-file"
              />
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPdf}
                data-testid="button-admin-upload-pdf"
              >
                {uploadingPdf ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <FileUp className="mr-2 h-4 w-4" />
                )}
                {uploadingPdf ? "Uploading..." : "Upload PDF"}
              </Button>
            </div>
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Title *</Label>
            <Input value={form.title} onChange={(e) => updateField("title", e.target.value)} required data-testid="input-admin-title" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="mb-1.5 block text-sm">Author *</Label>
              <Input value={form.author} onChange={(e) => updateField("author", e.target.value)} required data-testid="input-admin-author" />
            </div>
            <div>
              <Label className="mb-1.5 block text-sm">Sector *</Label>
              <Select value={form.sector} onValueChange={(v) => updateField("sector", v)}>
                <SelectTrigger data-testid="select-admin-sector"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{SECTORS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="mb-1.5 block text-sm">Sub-sector</Label>
              <Select value={form.subSector || ""} onValueChange={(v) => updateField("subSector", v)}>
                <SelectTrigger data-testid="select-admin-subsector"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{SUB_SECTORS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block text-sm">Year</Label>
              <Select value={String(form.year)} onValueChange={(v) => updateField("year", parseInt(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{YEARS.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="mb-1.5 block text-sm">Type</Label>
              <Select value={form.reportType} onValueChange={(v) => updateField("reportType", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{REPORT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block text-sm">Image URL</Label>
              <Input value={form.imageUrl} onChange={(e) => updateField("imageUrl", e.target.value)} placeholder="https://..." data-testid="input-admin-image-url" />
              {form.imageUrl && (
                <div className="mt-2 overflow-hidden rounded-md border border-border/50">
                  <img src={form.imageUrl} alt="Thumbnail preview" className="h-32 w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} data-testid="img-admin-thumbnail-preview" />
                </div>
              )}
            </div>
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Description</Label>
            <Textarea value={form.description} onChange={(e) => updateField("description", e.target.value)} rows={3} data-testid="input-admin-description" />
          </div>
          <Button type="submit" className="w-full" disabled={createMutation.isPending} data-testid="button-admin-submit-report">
            {createMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Add Report
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EditReportDialog({ report, onClose }: { report: Report; onClose: () => void }) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    title: report.title, author: report.author, sector: report.sector,
    subSector: report.subSector || "", year: report.year, reportType: report.reportType,
    description: report.description || "", sourceUrl: report.sourceUrl || "", imageUrl: report.imageUrl || "",
  });

  const updateField = (field: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PATCH", `/api/reports/${report.id}`, form);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports", "all"] });
      toast({ title: "Report updated" });
      onClose();
    },
    onError: (err: Error) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  return (
    <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto" data-testid="dialog-edit-report">
      <DialogHeader><DialogTitle>Edit Report</DialogTitle></DialogHeader>
      <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }} className="space-y-4">
        <div>
          <Label className="mb-1.5 block text-sm">Title</Label>
          <Input value={form.title} onChange={(e) => updateField("title", e.target.value)} data-testid="input-edit-title" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="mb-1.5 block text-sm">Author</Label>
            <Input value={form.author} onChange={(e) => updateField("author", e.target.value)} data-testid="input-edit-author" />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Sector</Label>
            <Select value={form.sector} onValueChange={(v) => updateField("sector", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{SECTORS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="mb-1.5 block text-sm">Sub-sector</Label>
            <Select value={form.subSector || ""} onValueChange={(v) => updateField("subSector", v)}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>{SUB_SECTORS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Year</Label>
            <Select value={String(form.year)} onValueChange={(v) => updateField("year", parseInt(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{YEARS.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="mb-1.5 block text-sm">Type</Label>
            <Select value={form.reportType} onValueChange={(v) => updateField("reportType", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{REPORT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label className="mb-1.5 block text-sm">Image URL</Label>
            <Input value={form.imageUrl} onChange={(e) => updateField("imageUrl", e.target.value)} data-testid="input-edit-image-url" />
            {form.imageUrl && (
              <div className="mt-2 overflow-hidden rounded-md border border-border/50">
                <img src={form.imageUrl} alt="Thumbnail preview" className="h-32 w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} data-testid="img-edit-thumbnail-preview" />
              </div>
            )}
          </div>
        </div>
        <div>
          <Label className="mb-1.5 block text-sm">Source URL</Label>
          <Input value={form.sourceUrl} onChange={(e) => updateField("sourceUrl", e.target.value)} data-testid="input-edit-source-url" />
        </div>
        <div>
          <Label className="mb-1.5 block text-sm">Description</Label>
          <Textarea value={form.description} onChange={(e) => updateField("description", e.target.value)} rows={3} data-testid="input-edit-description" />
        </div>
        <Button type="submit" className="w-full" disabled={mutation.isPending} data-testid="button-save-edit">
          {mutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Save Changes
        </Button>
      </form>
    </DialogContent>
  );
}

function BulkUploadDialog() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [progress, setProgress] = useState<{
    total: number; processed: number; succeeded: number; failed: number;
    results: Array<{ url: string; status: string; title?: string; error?: string }>;
  } | null>(null);
  const [sheetsUrl, setSheetsUrl] = useState("");
  const [loadingSheets, setLoadingSheets] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = () => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setProgress(null);
    setJobId(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/reports/bulk-upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Upload failed");
      }

      const data = await res.json();
      toast({ title: `Processing ${data.total} URLs`, description: "This may take a few minutes..." });
      startPolling(data.jobId, data.total);
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const startPolling = (id: string, total: number) => {
    setJobId(id);
    setProgress({ total, processed: 0, succeeded: 0, failed: 0, results: [] });

    pollRef.current = setInterval(async () => {
      try {
        const pollRes = await fetch(`/api/reports/bulk-upload/${id}`, { credentials: "include" });
        if (!pollRes.ok) return;
        const pollData = await pollRes.json();
        setProgress(pollData);

        if (pollData.processed >= pollData.total) {
          stopPolling();
          queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
          queryClient.invalidateQueries({ queryKey: ["/api/reports", "all"] });
          toast({ title: "Bulk upload complete", description: `${pollData.succeeded} succeeded, ${pollData.failed} failed` });
        }
      } catch {}
    }, 2000);
  };

  const handleSheetsSubmit = async () => {
    if (!sheetsUrl.trim()) return;
    setLoadingSheets(true);
    setProgress(null);
    setJobId(null);

    try {
      const res = await apiRequest("POST", "/api/reports/bulk-upload-sheets", { url: sheetsUrl.trim() });
      const data = await res.json();
      toast({ title: `Processing ${data.total} URLs from Google Sheet`, description: "This may take a few minutes..." });
      startPolling(data.jobId, data.total);
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    } finally {
      setLoadingSheets(false);
    }
  };

  const isComplete = progress && progress.processed >= progress.total;
  const pct = progress ? Math.round((progress.processed / progress.total) * 100) : 0;

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) stopPolling(); setOpen(v); }}>
      <DialogTrigger asChild>
        <Button variant="outline" data-testid="button-bulk-upload">
          <Upload className="mr-2 h-4 w-4" /> Bulk Upload
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto" data-testid="dialog-bulk-upload">
        <DialogHeader><DialogTitle>Bulk Upload Reports</DialogTitle></DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Upload an Excel/CSV file or paste a Google Sheets link with a column containing report URLs. The system will process each URL, extract metadata using AI, generate thumbnails, and create reports.
          </p>

          <div className="rounded-lg border border-dashed border-border/80 p-4 space-y-3">
            <p className="text-xs font-medium text-muted-foreground">Option 1: Google Sheets link</p>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={sheetsUrl}
                  onChange={(e) => setSheetsUrl(e.target.value)}
                  className="pl-9"
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  data-testid="input-sheets-url"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={handleSheetsSubmit}
                disabled={loadingSheets || !sheetsUrl.trim() || (!!progress && !isComplete)}
                data-testid="button-import-sheets"
              >
                {loadingSheets ? <Loader2 className="h-4 w-4 animate-spin" /> : "Import"}
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground">The sheet must be publicly accessible (anyone with the link can view).</p>

            <div className="relative flex items-center">
              <div className="flex-1 border-t border-border/50" />
              <span className="px-3 text-xs text-muted-foreground">or</span>
              <div className="flex-1 border-t border-border/50" />
            </div>

            <p className="text-xs font-medium text-muted-foreground">Option 2: Upload file</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileUpload}
              className="hidden"
              data-testid="input-bulk-file"
            />
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading || (!!progress && !isComplete)}
              data-testid="button-select-bulk-file"
            >
              {uploading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <FileUp className="mr-2 h-4 w-4" />
              )}
              {uploading ? "Reading file..." : "Select Excel / CSV File"}
            </Button>
          </div>

          {progress && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {isComplete ? "Complete" : "Processing..."}
                </span>
                <span className="font-medium">{progress.processed} / {progress.total}</span>
              </div>
              <Progress value={pct} className="h-2" />
              <div className="flex gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-green-500" /> {progress.succeeded} succeeded
                </span>
                <span className="flex items-center gap-1">
                  <XCircle className="h-3 w-3 text-destructive" /> {progress.failed} failed
                </span>
                {!isComplete && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {progress.total - progress.processed} remaining
                  </span>
                )}
              </div>

              {progress.results.length > 0 && (
                <div className="max-h-48 space-y-1 overflow-y-auto rounded border border-border/50 p-2">
                  {progress.results.map((r, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs">
                      {r.status === "success" ? (
                        <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-green-500" />
                      ) : (
                        <XCircle className="mt-0.5 h-3 w-3 shrink-0 text-destructive" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-medium">{r.title || r.url}</p>
                        {r.error && <p className="text-destructive">{r.error}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ReportModeration() {
  const { toast } = useToast();
  const [editReport, setEditReport] = useState<Report | null>(null);
  const [activeTab, setActiveTab] = useState("all");

  const { data: allReports, isLoading } = useQuery<Report[]>({
    queryKey: ["/api/reports", "all"],
    queryFn: async () => {
      const res = await fetch("/api/reports/all", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/reports/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports", "all"] });
      toast({ title: "Status updated" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/reports/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports", "all"] });
      toast({ title: "Report deleted" });
    },
  });

  const [generatingThumbId, setGeneratingThumbId] = useState<string | null>(null);
  const generateThumbnail = async (id: string) => {
    setGeneratingThumbId(id);
    try {
      const res = await apiRequest("POST", `/api/reports/${id}/generate-thumbnail`);
      const data = await res.json();
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports", "all"] });
      toast({ title: "Thumbnail generated", description: "AI-generated cover image has been applied" });
    } catch {
      toast({ title: "Failed to generate thumbnail", variant: "destructive" });
    } finally {
      setGeneratingThumbId(null);
    }
  };

  const getFiltered = (status: string) =>
    status === "all" ? allReports || [] : (allReports || []).filter((r) => r.status === status);

  const statusColor = (status: string) => {
    switch (status) {
      case "approved": return "default";
      case "pending": return "secondary";
      case "rejected": return "destructive";
      default: return "secondary";
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-foreground" data-testid="text-admin-title">
          Report Moderation
        </h1>
        <div className="flex items-center gap-2">
          <BulkUploadDialog />
          <AddReportDialog />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList data-testid="tabs-admin-status">
          <TabsTrigger value="all" data-testid="tab-all">All ({getFiltered("all").length})</TabsTrigger>
          <TabsTrigger value="pending" data-testid="tab-pending">Pending ({getFiltered("pending").length})</TabsTrigger>
          <TabsTrigger value="approved" data-testid="tab-approved">Approved ({getFiltered("approved").length})</TabsTrigger>
          <TabsTrigger value="rejected" data-testid="tab-rejected">Rejected ({getFiltered("rejected").length})</TabsTrigger>
        </TabsList>

        {["all", "pending", "approved", "rejected"].map((tab) => (
          <TabsContent key={tab} value={tab}>
            {isLoading ? (
              <div className="space-y-2 pt-4">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : getFiltered(tab).length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground" data-testid="empty-state-admin">
                No {tab === "all" ? "" : tab} reports
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto rounded-md border border-border/50">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[60px]">Thumb</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Author</TableHead>
                      <TableHead>Sector</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {getFiltered(tab).map((report) => (
                      <TableRow key={report.id} data-testid={`row-report-${report.id}`}>
                        <TableCell className="w-[60px] p-2">
                          {report.imageUrl ? (
                            <img
                              src={report.imageUrl}
                              alt={report.title}
                              className="h-16 w-12 rounded object-cover border border-border/50"
                              data-testid={`img-thumb-${report.id}`}
                            />
                          ) : (
                            <div
                              className="flex h-16 w-12 items-center justify-center rounded border border-dashed border-border/50 bg-muted/30"
                              data-testid={`img-thumb-missing-${report.id}`}
                            >
                              <ImagePlus className="h-4 w-4 text-muted-foreground/50" />
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate font-medium">{report.title}</TableCell>
                        <TableCell>{report.author}</TableCell>
                        <TableCell>{report.sector}</TableCell>
                        <TableCell>
                          <Badge variant={statusColor(report.status) as any} className="text-xs capitalize">
                            {report.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            {report.status !== "approved" && (
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => statusMutation.mutate({ id: report.id, status: "approved" })}
                                data-testid={`button-approve-${report.id}`}
                              >
                                <Check className="h-4 w-4 text-green-600" />
                              </Button>
                            )}
                            {report.status !== "rejected" && (
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => statusMutation.mutate({ id: report.id, status: "rejected" })}
                                data-testid={`button-reject-${report.id}`}
                              >
                                <X className="h-4 w-4 text-red-500" />
                              </Button>
                            )}
                            {!report.imageUrl && (
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => generateThumbnail(report.id)}
                                disabled={generatingThumbId === report.id}
                                title="Generate AI thumbnail"
                                data-testid={`button-gen-thumb-${report.id}`}
                              >
                                {generatingThumbId === report.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4 text-blue-500" />}
                              </Button>
                            )}
                            <Dialog open={editReport?.id === report.id} onOpenChange={(v) => !v && setEditReport(null)}>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => setEditReport(report)}
                                data-testid={`button-edit-${report.id}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              {editReport?.id === report.id && (
                                <EditReportDialog report={editReport} onClose={() => setEditReport(null)} />
                              )}
                            </Dialog>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => deleteMutation.mutate(report.id)}
                              data-testid={`button-delete-${report.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

export default function Admin() {
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const checkSession = async () => {
    try {
      const res = await fetch("/api/admin/session", { credentials: "include" });
      const data = await res.json();
      if (data.authenticated) {
        setAdminEmail(data.email);
      }
    } catch {} finally {
      setCheckingSession(false);
    }
  };

  useEffect(() => { checkSession(); }, []);

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/admin/logout");
    } catch {}
    setAdminEmail(null);
  };

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!adminEmail) {
    return <AdminLogin onLogin={(email) => setAdminEmail(email)} />;
  }

  return (
    <main className="min-h-screen bg-background" data-testid="page-admin">
      <div className="border-b border-border/60 bg-background/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <span className="text-xl font-semibold tracking-tight text-foreground">
            Oceans Admin
          </span>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground" data-testid="text-admin-email">{adminEmail}</span>
            <Button variant="outline" size="sm" onClick={handleLogout} data-testid="button-admin-logout">
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-6 py-8">
        <ReportModeration />
      </div>
    </main>
  );
}

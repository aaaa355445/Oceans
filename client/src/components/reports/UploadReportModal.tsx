import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Loader2, CheckCircle, Link as LinkIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { SECTORS, SUB_SECTORS, YEARS, REPORT_TYPES } from "@/lib/constants";

export default function UploadReportModal() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [autofilling, setAutofilling] = useState(false);
  const [rightsConfirmed, setRightsConfirmed] = useState(false);

  const [form, setForm] = useState({
    title: "",
    author: "",
    sector: "",
    subSector: "",
    year: new Date().getFullYear(),
    reportType: "Thesis",
    description: "",
    sourceUrl: "",
    imageUrl: "",
  });

  const updateField = (field: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/reports", {
        ...form,
        status: "pending",
        submittedBy: "Community Member",
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      setSubmitted(true);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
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
        imageUrl: data.imageUrl || prev.imageUrl,
        description: data.description || prev.description,
      }));
      if (data.error) {
        toast({ title: "Partial auto-fill", description: data.error });
      } else {
        toast({ title: "Auto-fill complete" });
      }
    } catch {
      toast({ title: "Auto-fill failed", description: "Could not extract metadata from this URL", variant: "destructive" });
    } finally {
      setAutofilling(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.author || !form.sector || !rightsConfirmed) {
      toast({ title: "Please fill all required fields and confirm rights", variant: "destructive" });
      return;
    }
    createMutation.mutate();
  };

  const handleClose = () => {
    setOpen(false);
    setTimeout(() => {
      setSubmitted(false);
      setRightsConfirmed(false);
      setForm({
        title: "", author: "", sector: "", subSector: "",
        year: new Date().getFullYear(), reportType: "Thesis",
        description: "", sourceUrl: "", imageUrl: "",
      });
    }, 300);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : handleClose())}>
      <DialogTrigger asChild>
        <Button data-testid="button-upload-report">
          <Upload className="mr-2 h-4 w-4" />
          Upload a Report
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto" data-testid="dialog-upload-report">
        <DialogHeader>
          <DialogTitle>{submitted ? "Report Submitted" : "Upload a Report"}</DialogTitle>
        </DialogHeader>

        {submitted ? (
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <CheckCircle className="h-12 w-12 text-green-500" />
            <p className="text-lg font-medium text-foreground" data-testid="text-upload-success">
              Submitted for review
            </p>
            <p className="text-sm text-muted-foreground">
              You'll see it once approved by the moderation team.
            </p>
            <Button variant="outline" onClick={handleClose} data-testid="button-close-success">
              Close
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label className="mb-1.5 block text-sm">Paste Report URL</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <LinkIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="https://..."
                    value={form.sourceUrl}
                    onChange={(e) => updateField("sourceUrl", e.target.value)}
                    className="pl-9"
                    data-testid="input-source-url"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAutofill}
                  disabled={autofilling || !form.sourceUrl}
                  data-testid="button-autofill"
                >
                  {autofilling ? <Loader2 className="h-4 w-4 animate-spin" /> : "Auto-fill"}
                </Button>
              </div>
            </div>

            <div>
              <Label className="mb-1.5 block text-sm">Report Title *</Label>
              <Input
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="Report title"
                required
                data-testid="input-report-title"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1.5 block text-sm">Author / Publisher *</Label>
                <Input
                  value={form.author}
                  onChange={(e) => updateField("author", e.target.value)}
                  placeholder="e.g., Accel"
                  required
                  data-testid="input-author"
                />
              </div>
              <div>
                <Label className="mb-1.5 block text-sm">Sector *</Label>
                <Select value={form.sector} onValueChange={(v) => updateField("sector", v)}>
                  <SelectTrigger data-testid="select-sector">
                    <SelectValue placeholder="Select sector" />
                  </SelectTrigger>
                  <SelectContent>
                    {SECTORS.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1.5 block text-sm">Sub-sector</Label>
                <Select value={form.subSector || ""} onValueChange={(v) => updateField("subSector", v)}>
                  <SelectTrigger data-testid="select-sub-sector">
                    <SelectValue placeholder="Select sub-sector" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUB_SECTORS.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1.5 block text-sm">Year</Label>
                <Select value={String(form.year)} onValueChange={(v) => updateField("year", parseInt(v))}>
                  <SelectTrigger data-testid="select-year">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {YEARS.map((y) => (
                      <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="mb-1.5 block text-sm">Report Type</Label>
              <Select value={form.reportType} onValueChange={(v) => updateField("reportType", v)}>
                <SelectTrigger data-testid="select-report-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REPORT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-1.5 block text-sm">Image URL</Label>
              <Input
                value={form.imageUrl}
                onChange={(e) => updateField("imageUrl", e.target.value)}
                placeholder="https://... (optional cover image)"
                data-testid="input-image-url"
              />
            </div>

            <div>
              <Label className="mb-1.5 block text-sm">Short Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Brief description of the report..."
                rows={3}
                data-testid="input-description"
              />
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer" data-testid="checkbox-rights">
              <Checkbox
                checked={rightsConfirmed}
                onCheckedChange={(v) => setRightsConfirmed(v as boolean)}
                className="mt-0.5"
              />
              <span className="text-sm text-foreground leading-snug">
                I confirm I have rights to share this report
              </span>
            </label>

            <Button
              type="submit"
              className="w-full"
              disabled={createMutation.isPending}
              data-testid="button-submit-report"
            >
              {createMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Submit for Review
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Mail, MessageSquare, Users, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const REASONS = ["Membership Application", "Partnership", "Other"];

export default function Contact() {
  const { toast } = useToast();

  const [form, setForm] = useState({
    name: "",
    email: "",
    firm: "",
    role: "",
    reason: "",
    message: "",
  });

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/contact", form);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Message sent", description: "We'll get back to you soon." });
      setForm({ name: "", email: "", firm: "", role: "", reason: "", message: "" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.reason || !form.message) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    mutation.mutate();
  };

  return (
    <main className="min-h-screen" data-testid="page-contact">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Get in touch
            </p>
            <h1
              className="mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
              data-testid="text-contact-title"
            >
              We'd love to hear from you.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground" data-testid="text-contact-about">
              Whether you're looking to join the community, explore a partnership, or just want to say hello — we're always happy to connect with like-minded people in the ecosystem.
            </p>

            <div className="mt-12 space-y-8">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-card/60">
                  <Mail className="h-5 w-5 text-foreground" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Email us directly</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Drop us a note and we'll respond within 24 hours.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-card/60">
                  <Users className="h-5 w-5 text-foreground" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Membership inquiries</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Curious about joining? Select "Membership Application" and tell us a bit about yourself.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-card/60">
                  <MessageSquare className="h-5 w-5 text-foreground" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Partnerships</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    We're open to collaborating with funds, accelerators, and operators.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border/50 bg-card/40 p-8 sm:p-10">
            <h2 className="text-xl font-semibold text-foreground">
              Send us a message
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Fill out the form below and we'll get back to you shortly.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label className="mb-1.5 block text-sm">Name *</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Your name"
                    required
                    data-testid="input-contact-name"
                  />
                </div>
                <div>
                  <Label className="mb-1.5 block text-sm">Email *</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="you@fund.com"
                    required
                    data-testid="input-contact-email"
                  />
                </div>
              </div>

              <div>
                <Label className="mb-1.5 block text-sm">Firm / Fund</Label>
                <Input
                  value={form.firm}
                  onChange={(e) => updateField("firm", e.target.value)}
                  placeholder="Where do you work?"
                  data-testid="input-contact-firm"
                />
              </div>

              <div>
                <Label className="mb-1.5 block text-sm">What brings you here? *</Label>
                <Select value={form.reason} onValueChange={(v) => updateField("reason", v)}>
                  <SelectTrigger data-testid="select-contact-reason">
                    <SelectValue placeholder="Select a reason" />
                  </SelectTrigger>
                  <SelectContent>
                    {REASONS.map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="mb-1.5 block text-sm">Your message *</Label>
                <Textarea
                  value={form.message}
                  onChange={(e) => updateField("message", e.target.value)}
                  placeholder="Tell us a bit about yourself and how we can help — we're all ears."
                  rows={5}
                  required
                  data-testid="input-contact-message"
                />
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={mutation.isPending}
                data-testid="button-submit-contact"
              >
                {mutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="mr-2 h-4 w-4" />
                )}
                Send Message
              </Button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}

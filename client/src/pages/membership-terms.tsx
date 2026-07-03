import { Link } from "wouter";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

const terms = [
  {
    title: "1. Payment is not a guarantee of admission",
    body: "Your one-time payment of ₹20,000 secures your application — it does not, by itself, grant you entry into the Oceans community. Every applicant is reviewed and verified. If your profile does not meet our criteria, your application will not be approved, regardless of payment.",
  },
  {
    title: "2. We verify everyone",
    body: "Oceans is an invite-only community of active VC & PE professionals. We verify your fund, your role, and your standing in the ecosystem. We reserve the absolute right to accept or decline any application at our sole discretion, without obligation to provide a reason.",
  },
  {
    title: "3. Refunds for declined applications",
    body: "If your application is not approved during verification, the one-time fee will be refunded in full. Once you have been admitted and granted access to the community, the one-time fee is non-refundable.",
  },
  {
    title: "4. Membership requires engagement",
    body: "Oceans is a community, not a directory. Members are expected to participate in good faith — contributing, helping, and showing up. Persistent inactivity, lurking without engagement, or treating the community purely as a personal broadcast channel may result in removal.",
  },
  {
    title: "5. You can be escorted out",
    body: "We reserve the right to remove any member, at any time, for conduct that harms the community. This includes spam, self-promotion without value, harassment, leaking private discussions, dishonesty about your credentials, or any behaviour that violates the spirit of the room. Removal for cause does not entitle you to a refund.",
  },
  {
    title: "6. No guarantee of outcomes",
    body: "Oceans provides access to a network — it does not promise deals, introductions, fundraising, returns, jobs, or any specific business outcome. Nothing shared within the community constitutes investment, legal, tax, or financial advice. Any action you take based on community discussions is your own responsibility.",
  },
  {
    title: "7. No guarantee of help",
    body: "While our members are generous with their time and expertise, Oceans cannot and does not guarantee that any member will respond to, assist with, or act on any request you make. Participation by other members is entirely voluntary.",
  },
  {
    title: "8. Confidentiality",
    body: "Discussions, documents, deal intel, and member information shared within Oceans are confidential. Sharing, screenshotting, forwarding, or publishing private community content outside the group without consent is grounds for immediate removal and may carry legal consequences.",
  },
  {
    title: "9. Access lasts as long as the community operates",
    body: "Your access continues for as long as the Oceans community operates. Should Oceans ever cease to operate, your access naturally concludes, and no further obligation or refund is owed.",
  },
  {
    title: "10. Changes to these terms",
    body: "We may update these terms from time to time to keep the community healthy and fair. Continued membership after any update constitutes acceptance of the revised terms.",
  },
];

export default function MembershipTerms() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 md:py-24" data-testid="page-membership-terms">
      <Link href="/">
        <Button variant="ghost" size="sm" className="mb-8 gap-2 -ml-2" data-testid="button-back-home">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Button>
      </Link>

      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/60 bg-card px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
        <ShieldAlert className="h-3.5 w-3.5" />
        Membership Terms
      </div>

      <h1
        className="text-4xl font-bold tracking-tight text-foreground md:text-5xl"
        data-testid="text-terms-title"
      >
        Membership Terms & Conditions
      </h1>

      <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
        Oceans is an invite-only community built on trust, verification, and
        engagement. Before you claim your seat, please read these terms
        carefully. By paying the one-time fee, you agree to everything below.
      </p>

      <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
        We believe in being completely transparent and clear — we have nothing
        to hide.
      </p>

      <div className="mt-12 space-y-10">
        {terms.map((term) => (
          <div key={term.title} data-testid={`term-${term.title.split(".")[0]}`}>
            <h2 className="text-lg font-semibold text-foreground md:text-xl">
              {term.title}
            </h2>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              {term.body}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-14 rounded-2xl border border-border/50 bg-card/50 p-8 text-center">
        <h3 className="text-xl font-semibold text-foreground">
          Ready to join the inner circle?
        </h3>
        <Link href="/checkout" className="mt-6 inline-block">
          <Button size="lg" data-testid="button-claim-membership-terms">
            Claim Your Seat
          </Button>
        </Link>
      </div>
    </main>
  );
}

import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="border-t border-border/60 bg-background" data-testid="footer">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
        <p className="text-sm text-muted-foreground" data-testid="text-copyright">
          &copy; {new Date().getFullYear()} Oceans. All rights reserved.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <Link
            href="/faqs"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            data-testid="link-footer-faqs"
          >
            FAQs
          </Link>
          <Link
            href="/contact"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            data-testid="link-footer-contact"
          >
            Contact
          </Link>
          <Link
            href="/privacy-policy"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            data-testid="link-footer-privacy"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms-conditions"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            data-testid="link-footer-terms"
          >
            Terms &amp; Conditions
          </Link>
          <Link
            href="/refund-policy"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            data-testid="link-footer-refund"
          >
            Refund Policy
          </Link>
          <Link
            href="/admin/reports"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            data-testid="link-footer-admin"
          >
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}

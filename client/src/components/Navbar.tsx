import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "FAQs", href: "/faqs" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/95 backdrop-blur-md"
      data-testid="navbar"
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3.5">
        <Link href="/" className="text-xl font-semibold tracking-tight text-foreground" data-testid="link-home-logo">
          Oceans
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                location === link.href
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid={`link-nav-${link.label.toLowerCase()}`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:block">
          <Link href="/checkout">
            <Button size="sm" data-testid="button-request-invite-nav">
              Apply for Membership
            </Button>
          </Link>
        </div>

        <button
          className="flex items-center md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          data-testid="button-mobile-menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-border/40 bg-background px-6 pb-4 pt-2 md:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`block rounded-md px-3 py-2.5 text-sm font-medium ${
                location === link.href
                  ? "text-foreground"
                  : "text-muted-foreground"
              }`}
              onClick={() => setMobileOpen(false)}
              data-testid={`link-mobile-${link.label.toLowerCase()}`}
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-2 px-3">
            <Link href="/checkout" onClick={() => setMobileOpen(false)}>
              <Button size="sm" className="w-full" data-testid="button-request-invite-mobile">
                Apply for Membership
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

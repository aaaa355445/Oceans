import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center" data-testid="page-not-found">
      <h1 className="text-6xl font-semibold text-foreground">404</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        Page not found
      </p>
      <Link href="/">
        <Button variant="outline" className="mt-6" data-testid="button-go-home">
          Back to Home
        </Button>
      </Link>
    </div>
  );
}

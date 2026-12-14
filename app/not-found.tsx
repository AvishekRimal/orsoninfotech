"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  const pathname = usePathname();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", pathname);
  }, [pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="text-center">
        <h1 className="mb-4 text-6xl font-extrabold gradient-text">404</h1>
        <p className="mb-3 text-xl font-bold text-foreground">Oops! Page not found</p>
        <p className="mb-8 text-sm text-muted-foreground italic">
          Could not find resource at: {pathname}
        </p>
        <Button variant="gradient" size="lg" asChild>
          <Link href="/">
            <ArrowLeft className="w-4 h-4" />
            Return to Home
          </Link>
        </Button>
      </div>
    </div>
  );
}

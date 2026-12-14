"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-x flex min-h-[60dvh] flex-col items-center justify-center py-24 text-center">
      <h1 className="text-[clamp(2.4rem,5vw,4rem)] font-extrabold">Something jammed the printer.</h1>
      <p className="mt-4 max-w-md text-lg text-ink-soft">Give it another go. If it keeps happening, let us know.</p>
      <Button onClick={reset} className="mt-8" size="lg">
        Try again
      </Button>
    </div>
  );
}

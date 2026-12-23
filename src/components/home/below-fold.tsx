"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ScrollTrigger } from "@/lib/motion/gsap";

/**
 * Homepage sections under the first screens. Laying the whole long page out at once kept phones
 * blank for about a second, so `.below-fold` (globals.css) lets the browser skip these sections
 * for the first paint. They are then laid out one at a time while the browser is idle, and the
 * scroll animations measured again now that every height is real.
 */
export function BelowFold({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const waiting = [...(root.current?.children ?? [])] as HTMLElement[];
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 50));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    let id = 0;
    const next = () => {
      const section = waiting.shift();
      if (!section) {
        ScrollTrigger.refresh();
        return;
      }
      section.style.contentVisibility = "visible";
      void section.offsetHeight; // lay it out now, in this idle moment
      id = idle(next, { timeout: 300 });
    };
    id = idle(next, { timeout: 300 });
    return () => cancel(id);
  }, []);

  return (
    <div ref={root} className="below-fold">
      {children}
    </div>
  );
}

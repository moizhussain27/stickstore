"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Media queries shared by CSS (`scene:` variant in globals.css) and GSAP's matchMedia.
 * `scene`  → large screens that allow motion: sticky, scroll-scrubbed scenes.
 * `motion` → any screen that allows motion: lighter reveals (mobile/tablet included).
 * Anything else (reduced motion) gets the static layout with no JS animation at all.
 */
export const MQ = {
  scene: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  motion: "(prefers-reduced-motion: no-preference)",
  finePointer: "(hover: hover) and (pointer: fine)",
} as const;

export { gsap, ScrollTrigger, useGSAP };

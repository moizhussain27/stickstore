"use client";

import { Component, useEffect, useRef, type ReactNode } from "react";

/** 2D view of the print face — used when WebGL isn't available. */
export function FlatPreview({ source, version }: { source: HTMLCanvasElement | null; version: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || !source || !source.width) return;
    c.width = source.width;
    c.height = source.height;
    c.getContext("2d")?.drawImage(source, 0, 0);
  }, [source, version]);
  return (
    <div className="grid h-full place-items-center p-10">
      <canvas ref={ref} className="max-h-full max-w-full rounded-sm shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)]" aria-hidden />
    </div>
  );
}

/** Falls back to the flat preview if the 3D scene can't start (no WebGL, lost context). */
export class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("[studio] 3D preview unavailable, showing 2D preview instead.", error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

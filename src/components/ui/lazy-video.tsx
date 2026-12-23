"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Silent looping clip from /public/videos. Nothing loads with the page: the cover is fetched when
 * the clip is about a screen away (never, for one hidden at this screen size), the video when it
 * comes near, and it pauses when it leaves. With data saver or reduced
 * motion on, it waits for the visitor to press play.
 */
export function LazyVideo({ name, label, width, height, className }: { name: string; label: string; width: number; height: number; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [cover, setCover] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) stopped.current = true;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) video.pause();
        else if (!stopped.current) video.play().catch(() => {});
      },
      { rootMargin: "150px" },
    );
    const coverWatch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setCover(true);
        coverWatch.disconnect();
      },
      { rootMargin: "900px" },
    );
    watch.observe(video);
    coverWatch.observe(video);
    return () => {
      watch.disconnect();
      coverWatch.disconnect();
    };
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    stopped.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <div className={cn("relative overflow-hidden bg-paper-deep", className)}>
      <video
        ref={ref}
        src={`/videos/${name}.mp4`}
        poster={cover ? `/videos/${name}-cover.webp` : undefined}
        width={width}
        height={height}
        preload="none"
        muted
        loop
        playsInline
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause video" : "Play video"}
        className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-ink/60 text-card transition-colors hover:bg-ink"
      >
        {playing ? <Pause className="size-4" fill="currentColor" /> : <Play className="size-4" fill="currentColor" />}
      </button>
    </div>
  );
}

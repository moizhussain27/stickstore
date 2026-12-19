"use client";

import { Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { uid } from "@/lib/utils";

/**
 * Real live viewer count via Supabase Realtime Presence (no database table needed).
 * Every open product page joins `viewers:<productId>`; the count is the number of
 * people actually on this page right now. Shown only when someone besides you is here.
 */
export function LiveViewers({ productId }: { productId: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    const channel = supabase.channel(`viewers:${productId}`, {
      config: { presence: { key: uid() } },
    });
    channel
      .on("presence", { event: "sync" }, () => setCount(Object.keys(channel.presenceState()).length))
      .subscribe((status) => {
        if (status === "SUBSCRIBED") void channel.track({ at: Date.now() });
      });
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [productId]);

  if (count < 2) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft" aria-live="polite">
      <span className="relative flex size-2" aria-hidden>
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-peel opacity-60 motion-reduce:animate-none" />
        <span className="relative inline-flex size-2 rounded-full bg-peel" />
      </span>
      <Eye className="size-3.5" aria-hidden />
      {count} people viewing now
    </span>
  );
}
